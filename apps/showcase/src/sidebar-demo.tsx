import { useRef, useState } from 'react';
import { Button, Sidebar, SidebarToggle } from '@eacsu/mina-ui';

export function SidebarDemo() {
  const [left, setLeft] = useState(false);
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState(280);
  const trigger = useRef<HTMLButtonElement>(null);
  return <div style={{width:'100%'}}>
    <Button variant="ghost" onClick={() => setLeft(!left)}>切换至{left ? '右' : '左'}侧</Button>
    <SidebarToggle ref={trigger} controls="demo-sidebar" open={open} onOpenChange={setOpen}>
      {open ? '收起' : '展开'}字段统计
    </SidebarToggle>
    <div style={{display:'flex', flexDirection:left ? 'row-reverse' : 'row', height:220, marginTop:16}}>
      <div style={{flex:1, minWidth:0, overflow:'hidden', whiteSpace:'nowrap'}}>
        <h3>语音数据</h3>
        {['说话人', '音频时长', '采集地点'].map(name => <p key={name}>{name}</p>)}
      </div>
      <Sidebar id="demo-sidebar" title="字段统计" side={left ? 'left' : 'right'}
        open={open} onOpenChange={setOpen} returnFocusTo={trigger}
        width={width} onWidthChange={setWidth} minWidth={160} defaultWidth={280} maxWidth={360}>
        <p>音频时长 · 120 条记录</p>
        <p>平均 6.2 秒</p>
        <small>边栏宽度 {width} px</small>
      </Sidebar>
    </div>
  </div>;
}
