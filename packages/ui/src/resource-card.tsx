import type { MouseEventHandler, ReactElement, ReactNode } from 'react';
import {
  Card, CardAction, CardActions, CardDescription, CardFooter, CardHeader, CardMeta, CardTitle,
  type CardProps,
} from './cards.js';
import { IconStat, MetaList, type IconStatProps } from './metadata.js';
import { ObjectTitle } from './primitives.js';

type MainAction =
  | { href: string; onClick?: never; renderAction?: never }
  | { href?: never; onClick?: MouseEventHandler<HTMLButtonElement>; renderAction?: never }
  | { href?: never; onClick?: never; renderAction: (title: ReactElement) => ReactElement };

export type ResourceCardProps = Omit<CardProps, 'children' | 'onClick' | 'outlined' | 'variant'> &
  MainAction & {
    title: string;
    owner?: string;
    ownerPlacement?: 'inline' | 'above';
    leading?: ReactNode;
    description?: ReactNode;
    meta?: readonly ReactNode[];
    stats?: readonly IconStatProps[];
    trailing?: ReactNode;
    actions?: ReactNode;
    footer?: ReactNode;
  };

function hasContent(value: ReactNode) {
  return value != null && typeof value !== 'boolean' && (typeof value !== 'string' || value.trim() !== '');
}

export function ResourceCard({
  title, owner, ownerPlacement = 'inline', leading, description, meta, stats, trailing, actions,
  footer, href, onClick, renderAction, className = '', ...props
}: ResourceCardProps) {
  const above = ownerPlacement === 'above' && !!owner?.trim();
  const name = (
    <CardTitle title={owner?.trim() ? `${owner} / ${title}` : title}>
      <ObjectTitle title={title} owner={above ? undefined : owner} />
    </CardTitle>
  );
  let primary = name;
  if (renderAction) primary = renderAction(name);
  else if (href !== undefined) primary = <CardAction href={href}>{name}</CardAction>;
  else if (onClick) primary = <CardAction onClick={onClick}>{name}</CardAction>;

  const controls = hasContent(actions) && <CardActions>{actions}</CardActions>;
  const details = hasContent(footer) ? footer : (stats?.length || hasContent(trailing)) ? (
    <>
      {stats?.map((stat) => <IconStat key={stat.label} {...stat} />)}
      {hasContent(trailing) && <span className="mi-resource-trailing">{trailing}</span>}
    </>
  ) : null;
  return (
    <Card variant="flat" className={`mi-resource-card ${className}`} {...props}>
      {!above && leading}
      <div className="mi-resource-body">
        {above && (
          <CardHeader className="mi-resource-owner">
            {leading}
            <span>{owner}</span>
            {controls}
          </CardHeader>
        )}
        <CardHeader>
          {primary}
          {!above && controls}
        </CardHeader>
        {hasContent(description) && <CardDescription>{description}</CardDescription>}
        {meta && <CardMeta><MetaList items={meta} /></CardMeta>}
        {hasContent(details) && <CardFooter>{details}</CardFooter>}
      </div>
    </Card>
  );
}
