import React, { useState } from 'react'
import { loadStore, saveStore, clearStore } from '../utils/storage.js'

function parseList(txt) {
  if (!txt) return []
  try { if (txt.trim().startsWith('[')) return JSON.parse(txt) } catch {}
  return txt.split(/[^0-9.+-eE]+/).map(s=>s.trim()).filter(Boolean).map(Number).filter(n=>Number.isFinite(n))
}

function CatEditor({ title, unit, cat, onChange }) {
  const [dU, setDU] = useState((cat.dailyUsage||[]).join(', '))
  const [dA, setDA] = useState((cat.dailyAmount||[]).join(', '))
  const [mU, setMU] = useState((cat.monthlyUsage||[]).join(', '))
  const [mA, setMA] = useState((cat.monthlyAmount||[]).join(', '))
  const apply = () => onChange({ dailyUsage: parseList(dU), dailyAmount: parseList(dA), monthlyUsage: parseList(mU), monthlyAmount: parseList(mA) })
  return (
    <div className="card">
      <h3 style={{marginTop:0}}>{title}</h3>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
        <label className="kpi"><span className="label">이번달 일일 사용량 ({unit})</span><textarea className="input" rows={5} value={dU} onChange={e=>setDU(e.target.value)} /></label>
        <label className="kpi"><span className="label">이번달 일일 금액 (KRW)</span><textarea className="input" rows={5} value={dA} onChange={e=>setDA(e.target.value)} /></label>
        <label className="kpi"><span className="label">올해 월별 사용량 ({unit})</span><textarea className="input" rows={5} value={mU} onChange={e=>setMU(e.target.value)} /></label>
        <label className="kpi"><span className="label">올해 월별 금액 (KRW)</span><textarea className="input" rows={5} value={mA} onChange={e=>setMA(e.target.value)} /></label>
      </div>
      <div style={{marginTop:8}}><button className="btn" onClick={apply}>이 섹션 저장</button></div>
    </div>
  )
}

export default function DataEditor({ onApplied }) {
  const store = loadStore()
  const next = structuredClone(store)
  const setCat = (key, data) => { next.usage[key] = { ...next.usage[key], ...data } }
  const setTr  = (name, data) => { next.usage.transformers[name] = { ...next.usage.transformers[name], ...data } }
  const saveAll = () => { saveStore(next); onApplied?.(); alert('입력 데이터 저장/적용 완료') }
  const wipe = () => { clearStore(); onApplied?.(); alert('저장값 초기화 완료') }

  const [note, setNote] = useState(store.note||'')
  const saveNote = () => { next.note = note; saveStore(next); onApplied?.(); alert('메모 저장됨') }

  return (
    <div className="grid">
      <div className="card" style={{gridColumn:'span 12'}}>
        <h3 style={{marginTop:0}}>운영상 메모</h3>
        <div className="muted" style={{marginBottom:6}}>예: 폭염/한파, 설비 점검, 휴무 등 — AI 요약에 참고로 반영됩니다.</div>
        <textarea className="input" rows={3} value={note} onChange={e=>setNote(e.target.value)} placeholder="예: 폭염으로 냉방 부하 증가 예상" />
        <div style={{marginTop:8}}><button className="btn" onClick={saveNote}>메모 저장</button></div>
      </div>

      <div style={{gridColumn:'span 12'}}><div className="muted">입력은 CSV 또는 JSON 배열을 허용합니다. 예) <code>100,120,98</code> 또는 <code>[100,120,98]</code></div></div>
      <div style={{gridColumn:'span 12'}}><CatEditor title="전기" unit="kWh" cat={store.usage.elec} onChange={(d)=>setCat('elec', d)} /></div>
      <div style={{gridColumn:'span 12'}}><CatEditor title="수도" unit="m³"   cat={store.usage.water} onChange={(d)=>setCat('water', d)} /></div>
      <div style={{gridColumn:'span 12'}}><CatEditor title="가스 - LPG" unit="kg" cat={store.usage.lpg} onChange={(d)=>setCat('lpg', d)} /></div>
      <div style={{gridColumn:'span 12'}}><CatEditor title="가스 - LN2" unit="kg" cat={store.usage.ln2} onChange={(d)=>setCat('ln2', d)} /></div>

      <div className="card" style={{gridColumn:'span 12'}}>
        <h3 style={{marginTop:0}}>변압기별 (TR#1, TR#2, TR#3, TR#3-1, TR#4, TR#5)</h3>
        <div style={{display:'grid', gap:12}}>
          {Object.keys(store.usage.transformers).map(name => (
            <CatEditor key={name} title={name} unit="kWh" cat={store.usage.transformers[name]} onChange={(d)=>setTr(name, d)} />
          ))}
        </div>
      </div>

      <div style={{display:'flex', gap:8, gridColumn:'span 12'}}>
        <button className="btn" onClick={saveAll}>모든 입력 저장/적용</button>
        <button className="btn ghost" onClick={wipe}>모든 입력 초기화</button>
      </div>
    </div>
  )
}
