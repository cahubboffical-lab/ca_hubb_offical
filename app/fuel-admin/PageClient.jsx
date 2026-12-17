"use client";
import { useState } from "react";
const types = [["high_octane", "High Octane"], ["lpg", "LPG"], ["kerosene_oil", "Kerosene Oil"]];
export default function FuelAdmin() {
  const [fuel, setFuel] = useState(types[0][0]);
  const [price, setPrice] = useState("");
  const [secret, setSecret] = useState("");
  const [message, setMessage] = useState("");
  async function submit(e) {
    e.preventDefault();setMessage("Saving...");
    try {
      const res = await fetch("/api/fuel/manual", { method: "POST", headers: { "Content-Type": "application/json", "x-fuel-admin-secret": secret }, body: JSON.stringify({ fuel, price: Number(price) }), cache: "no-store" });
      const result = await res.json();
      if (!res.ok) throw Error(result.error || "Unable to save");
      setMessage("Saved successfully");setPrice("");
    } catch (err) { setMessage(err.message); }
  }
  return <main style={{maxWidth:480,margin:"60px auto",padding:24,fontFamily:"inherit"}}><h1>CA HUBB Fuel Admin</h1><p>Authorized staff only. Set the fuel admin secret in the server environment.</p><form onSubmit={submit} style={{display:"grid",gap:16}}><label>Fuel<select style={{display:"block",width:"100%",padding:10}} value={fuel} onChange={e=>setFuel(e.target.value)}>{types.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label>Price (PKR per litre)<input style={{display:"block",width:"100%",padding:10}} type="number" min="0.01" step="0.01" required value={price} onChange={e=>setPrice(e.target.value)}/></label><label>Admin secret<input style={{display:"block",width:"100%",padding:10}} type="password" required value={secret} onChange={e=>setSecret(e.target.value)} autoComplete="off"/></label><button style={{padding:12,background:"#293850",color:"white",borderRadius:10}} type="submit">Save price</button></form><p role="status">{message}</p></main>;
}
