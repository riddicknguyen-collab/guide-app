(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KanbanPDF = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const W = 841.89, H = 595.28;
  const colors = {
    green: ['#166b47','#eaf6ef'], red: ['#b42328','#fff0ef'],
    orange: ['#9b5008','#fff4e5'], blue: ['#245b9c','#edf4ff']
  };
  const clean = s => s.trim().replace(/→/g, '>').replace(/\s+/g, ' ');
  function readModel(doc) {
    const txt = (node, selector) => clean(node.querySelector(selector).textContent);
    const tone = node => Object.keys(colors).find(c => node.classList.contains(c)) || 'blue';
    return {
      title: txt(doc, 'h1'), notice: txt(doc, '.notice'),
      urgent: Array.from(doc.querySelectorAll('.now-action'), a => ({title:txt(a,'.now-copy strong'),sub:txt(a,'.now-copy small')})),
      warning: txt(doc, '.warning p'), footer: Array.from(doc.querySelector('.footer').children, e => clean(e.textContent)).join(' · '),
      lanes: Array.from(doc.querySelectorAll('.board .lane'), lane => ({
        title: txt(lane, '.step-copy'), tone: tone(lane.querySelector('.step')),
        cards: Array.from(lane.querySelector('.lane-cards').children, node => ({
          title: txt(node, 'h2, h3') + ' · ' + txt(node, '.role'), tone: tone(node),
          contact: node.id === 'contact' ? {name: txt(node,'.name'), number: txt(node,'.number'), note: txt(node,'p')} : null,
          tasks: Array.from(node.querySelectorAll('.task'), task => ({
            no: txt(task,'.task-no'), text: clean(task.lastElementChild.textContent),
            checked: task.querySelector('input').checked
          }))
        }))
      }))
    };
  }
  function render(canvas, model) {
    const ctx = canvas.getContext('2d');
    ctx.save(); ctx.scale(canvas.width/W, canvas.height/H);
    const margin = 15, gap = 8, inner = W-2*margin;
    const ratios = [1.05,1.32,1.32,1.31];
    const widths = ratios.map(r => (inner-3*gap)*r/5);
    const font = (size,bold) => {ctx.font = (bold?'700 ':'400 ')+size+'px "Noto Sans", Arial, sans-serif';};
    function wrap(text, width, size, bold) {
      font(size,bold);
      let lines=[], line='';
      for (const word of text.split(/\s+/)) {
        if (line && ctx.measureText(line+' '+word).width>width) {lines.push(line);line='';}
        if (ctx.measureText(word).width>width) {
          if(line){lines.push(line);line='';}
          for(const c of Array.from(word)) {
            if(line&&ctx.measureText(line+c).width>width){lines.push(line);line='';}
            line+=c;
          }
        } else line += (line?' ':'')+word;
      }
      if(line)lines.push(line);
      return lines;
    }
    function rounded(x,y,w,h,r,fill,stroke) {
      ctx.beginPath(); ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
      ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
      ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
      ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.6;ctx.stroke();}
    }
    function lines(ls,x,y,size,leading,color,bold) {
      font(size,bold);ctx.textBaseline='top';ctx.fillStyle=color;
      ls.forEach((t,i)=>ctx.fillText(t,x,y+i*leading));
    }
    function measure(fs) {
      const lead=fs*1.23, hs=fs+0.55, headLead=hs*1.16;
      const lanes=model.lanes.map((lane,i)=>{
        const width=widths[i]-10, content=width-14;
        const cards=lane.cards.map(card=>{
          const heading=wrap(card.title,content-2,hs,true);
          const tasks=card.tasks.map(task=>({...task,ls:wrap(task.text,content-27,fs,false)}));
          const contact=card.contact&&{...card.contact,ls:wrap(card.contact.note,content,fs,false)};
          let height=6+heading.length*headLead+5;
          if(contact) height+=12+19+contact.ls.length*lead+5;
          for(const task of tasks)height+=Math.max(lead,task.ls.length*lead)+3.0;
          return {...card,heading,tasks,contact,height:height+3};
        });
        return {...lane,width:widths[i],cards,height:10+cards.reduce((s,c)=>s+c.height,0)+Math.max(0,cards.length-1)*5};
      });
      const notice=wrap(model.notice,inner-27,fs,true);
      const warning=wrap(model.warning,inner-27,fs,false);
      const footer=wrap(model.footer,inner,7.5,false);
      const noticeH=notice.length*lead+10, warningH=warning.length*lead+22;
      const quickH=54;
      const boardY=59+quickH+noticeH+50;
      const boardH=Math.max(...lanes.map(l=>l.height));
      const end=boardY+boardH+8+warningH+7+footer.length*9;
      return {fs,lead,hs,headLead,lanes,notice,warning,footer,noticeH,warningH,quickH,boardY,boardH,end};
    }
    let L=measure(10.25);
    while (L.end>H-13 && L.fs>6.7) L=measure(L.fs-.15);
    if(L.end>H-10) throw Error('Nội dung vượt quá khổ A4.');
    const {fs,lead,hs,headLead,boardY,boardH}=L;
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
    rounded(margin,margin,inner,36,7,'#14283f');
    lines([model.title],margin+13,margin+7,19,22,'#ffffff',true);
    const all=model.lanes.flatMap(l=>l.cards.flatMap(c=>c.tasks));
    const count=all.filter(t=>t.checked).length;
    const progress=count+' / '+all.length+' hoàn thành';
    font(9,true);lines([progress],W-margin-12-ctx.measureText(progress).width,margin+13,9,11,'#ffffff',true);
    // Ba việc ưu tiên đọc trước checklist: đồng bộ với sơ đồ trên web.
    rounded(margin,56,inner,L.quickH,6,'#fff0ef','#edb9bc');
    lines(['3 VIỆC KHẨN CẤP'],margin+8,61,10,12,'#b42328',true);
    lines(['Thực hiện song song'],margin+116,62,8.5,11,'#873741',false);
    const tileW=(inner-26)/3;
    model.urgent.forEach((item,i)=>{
      const tx=margin+7+i*(tileW+6),ty=75;
      rounded(tx,ty,tileW,29,4,'#fff','#edb9bc');
      rounded(tx+5,ty+4,21,21,4,'#b42328');
      ctx.save();ctx.translate(tx+15.5,ty+14.5);ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
      if(i===0){ctx.moveTo(0,0);ctx.lineTo(-5,-6);ctx.lineTo(-7,-4);ctx.quadraticCurveTo(-6,4,4,7);ctx.lineTo(7,4);ctx.lineTo(1,1);ctx.lineTo(-1,3);ctx.lineTo(-5,-1);ctx.lineTo(-3,-3);}
      if(i===1){ctx.rect(-6,-1,12,8);ctx.moveTo(-3,-1);ctx.lineTo(-3,-4);ctx.quadraticCurveTo(0,-10,3,-4);ctx.lineTo(3,-1);}
      if(i===2){ctx.rect(-6,-6,12,9);ctx.moveTo(-6,3);ctx.lineTo(-8,6);ctx.lineTo(8,6);ctx.lineTo(6,3);}
      ctx.stroke();ctx.restore();
      lines([item.title],tx+32,ty+4,10.5,12,'#b42328',true);
      lines([item.sub],tx+32,ty+17,8,9,'#70464b',false);
    });
    rounded(margin,59+L.quickH,inner,L.noticeH,5,'#eff4fa','#d9e3ed');
    lines(['!'],margin+8,64+L.quickH,fs+2,lead,'#245b9c',true);
    lines(L.notice,margin+21,64+L.quickH,fs,lead,'#273b50',true);
    const centers=[];let x=margin;
    for(const lane of L.lanes){centers.push(x+lane.width/2);x+=lane.width+gap;}
    const cy=boardY-34;
    ctx.strokeStyle='#b9c8d8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(centers[0],cy);ctx.lineTo(centers[3],cy);ctx.stroke();
    function stageIcon(i,cx,cy,tone){
      ctx.fillStyle=tone;ctx.beginPath();ctx.arc(cx,cy,12,0,Math.PI*2);ctx.fill();
      ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
      if(i===0){ctx.rect(-4,-7,8,14);ctx.moveTo(-1,4.5);ctx.lineTo(1,4.5);}
      if(i===1){ctx.rect(-6,-1,12,8);ctx.moveTo(-3,-1);ctx.lineTo(-3,-4);ctx.quadraticCurveTo(0,-10,3,-4);ctx.lineTo(3,-1);}
      if(i===2){ctx.moveTo(0,-7);ctx.lineTo(6,-4);ctx.lineTo(5,2);ctx.quadraticCurveTo(3,6,0,8);ctx.quadraticCurveTo(-3,6,-5,2);ctx.lineTo(-6,-4);ctx.closePath();ctx.moveTo(-3,0);ctx.lineTo(-1,2);ctx.lineTo(3,-2);}
      if(i===3){ctx.arc(0,0,6,.4,5.7);ctx.moveTo(3,-5);ctx.lineTo(6,-1);ctx.lineTo(7,-6);ctx.moveTo(-3,0);ctx.lineTo(-1,2);ctx.lineTo(3,-2);}
      ctx.stroke();ctx.restore();
    }
    x=margin;
    L.lanes.forEach((lane,i)=>{
      const [accent,tint]=colors[lane.tone];
      stageIcon(i,centers[i],cy,accent);
      font(10.1,true);lines([lane.title],centers[i]-ctx.measureText(lane.title).width/2,cy+16,10.1,12,accent,true);
      rounded(x,boardY,lane.width,boardH,7,'#f3f6f9','#e0e6ed');
      let y=boardY+5;const cardX=x+5,cardW=lane.width-10;
      for(const c of lane.cards){
        const [ca,ct]=colors[c.tone];
        rounded(cardX,y,cardW,c.height,5,'#ffffff','#d5dce6');
        const titleH=6+c.heading.length*headLead+4;
        rounded(cardX+1,y+1,cardW-2,titleH,4,ct);
        ctx.fillStyle=ca;ctx.fillRect(cardX+1,y+2,2.5,titleH-2);
        lines(c.heading,cardX+7,y+5,hs,headLead,ca,true);
        let ty=y+titleH+2;
        if(c.contact){
          lines([c.contact.name],cardX+7,ty,fs+0.5,12,ca,true);ty+=12;
          lines([c.contact.number],cardX+7,ty,15.5,19,ca,true);ty+=19;
          lines(c.contact.ls,cardX+7,ty,fs,lead,'#37465a',false);
        }
        for(const t of c.tasks){
          rounded(cardX+7,ty+1,7.5,7.5,1.4,t.checked?'#16764a':'#fff',t.checked?'#16764a':'#96a6b8');
          if(t.checked){ctx.strokeStyle='#fff';ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(cardX+8.5,ty+4.5);ctx.lineTo(cardX+10.1,ty+6.2);ctx.lineTo(cardX+13,ty+2.7);ctx.stroke();}
          lines([t.no],cardX+17,ty,fs,lead,ca,true);
          lines(t.ls,cardX+34,ty,fs,lead,'#172b42',false);
          ty+=Math.max(lead,t.ls.length*lead)+3.0;
        }
        y+=c.height+5;
      }
      x+=lane.width+gap;
    });
    const wy=boardY+boardH+8;
    rounded(margin,wy,inner,L.warningH,5,'#fff1ef','#e9adab');
    lines(['!'],margin+8,wy+6,fs+4,lead,'#b42328',true);
    lines(['TUYỆT ĐỐI KHÔNG'],margin+22,wy+5,fs+0.7,lead,'#b42328',true);
    lines(L.warning,margin+22,wy+16,fs,lead,'#692b2e',false);
    lines(L.footer,margin,wy+L.warningH+7,7.5,9,'#526176',false);
    ctx.restore();
    return {fontSize:fs,bottom:L.end,width:W,height:H};
  }
  function pdfFromJpeg(jpeg,pixelW,pixelH) {
    const enc=new TextEncoder(); const chunks=[], offsets=[0];let length=0;
    function push(s){const b=typeof s==='string'?enc.encode(s):s;chunks.push(b);length+=b.length;}
    function obj(n,s){offsets[n]=length;push(n+' 0 obj\n'+s+'\nendobj\n');}
    push('%PDF-1.4\n');
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
    obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offsets[4]=length;push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+pixelW+' /Height '+pixelH+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');push(jpeg);push('\nendstream\nendobj\n');
    const stream='q\n'+W+' 0 0 '+H+' 0 0 cm\n/Im0 Do\nQ\n';
    obj(5,'<< /Length '+enc.encode(stream).length+' >>\nstream\n'+stream+'endstream');
    const xref=length;push('xref\n0 6\n0000000000 65535 f \n');
    for(let i=1;i<=5;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    const result=new Uint8Array(length);let pos=0;
    for(const b of chunks){result.set(b,pos);pos+=b.length;}return result;
  }
  function download(doc) {
    const canvas=doc.createElement('canvas');canvas.width=Math.round(W*4);canvas.height=Math.round(H*4);
    render(canvas,readModel(doc));
    const jpeg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.96).split(',')[1]),c=>c.charCodeAt(0));
    const url=URL.createObjectURL(new Blob([pdfFromJpeg(jpeg,canvas.width,canvas.height)],{type:'application/pdf'}));
    const a=doc.createElement('a');a.href=url;a.download='quy-trinh-mat-laptop-m365-Kanban-A4.pdf';
    doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  return {readModel,render,pdfFromJpeg,download,W,H};
}));
