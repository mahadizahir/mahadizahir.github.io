(() => {
  "use strict";
  const zone = "Asia/Kuala_Lumpur";
  const date = () => new Date().toLocaleDateString("sv-SE", {timeZone:zone});
  const now = () => Date.now()/1000;
  const clock = () => new Date().toLocaleTimeString("ms-MY",{timeZone:zone,hour:"2-digit",minute:"2-digit"});
  let serial = 0;
  const id = () => ++serial;
  const settings = {panggilan:"Tuan",bahasa:"ms",zon_waktu:zone,waktu_taklimat:"08:00",peribahasa_harian:"true",cuaca_aktif:"true"};
  const identity = {
    nama_sistem:"TUAH AI",identiti_budaya:"Demo interaktif",versi:"1.0",
    get panggilan(){return settings.panggilan},
    moto:"Berakal dalam tindakan, beradab dalam bicara, beramanah dalam khidmat.",
    slogan:"Pendamping Digital Berjiwa Melayu",
    akronim:["Taat","Unggul","Amanah","Hikmah"].map(kata=>({huruf:kata[0],kata})),
    modul:Object.entries(window.Views).map(([id,v])=>({id,nama:v.tajuk,inggeris:v.inggeris,status:"aktif"}))
  };
  const tasks = [
    ["Siapkan cadangan projek Kedai Rimba","tinggi",11],
    ["Uji aliran tempahan n8n","tinggi",14],
    ["Semak maklum balas pelanggan","sederhana",17],
    ["Kemas kini portfolio","rendah",9]
  ].map(([tajuk,keutamaan,h],i)=>({id:id(),tajuk,keutamaan,tarikh_akhir:date()+"T"+String(h).padStart(2,"0")+":00",status:i===3?"selesai":"terbuka"}));
  const events = [
    {tajuk:"Taklimat pasukan",lokasi:"Studio",mula:date()+"T09:30",tamat:date()+"T10:00"},
    {tajuk:"Demo bersama Kedai Rimba",lokasi:"Dalam talian",mula:date()+"T15:00",tamat:date()+"T15:45"}
  ];
  const notes = [
    {id:id(),tajuk:"Kedai Rimba",isi:"Sediakan borang pesanan, pengesahan pelanggan dan laporan jualan mingguan.",tag:"Projek",dikemas_kini:now()},
    {id:id(),tajuk:"Senarai semak demo",isi:"Uji borang dengan data contoh. Semak rekod dalam Benteng.",tag:"Bengkel",dikemas_kini:now()}
  ];
  const approvals = [], audit = [];
  const pending = ()=>approvals.filter(p=>p.status==="menunggu");
  const open = ()=>tasks.filter(t=>t.status!=="selesai").sort((a,b)=>{
    const order={tinggi:0,sederhana:1,rendah:2};
    return order[a.keutamaan]-order[b.keutamaan]||(a.tarikh_akhir||"z").localeCompare(b.tarikh_akhir||"z");
  });
  const today = ()=>events.filter(a=>a.mula.startsWith(date()));
  const stats = ()=>({tugasan_terbuka:open().length,tugasan_selesai:tasks.length-open().length,nota:notes.length});
  const log = (tindakan,butiran,hasil="ok")=>audit.unshift({masa:now(),tindakan,butiran,hasil});
  const policy = {"tugasan.cipta":"auto","tugasan.selesai":"auto","nota.cipta":"auto","acara.cipta":"auto","tugasan.hapus":"perlu_perkenan","nota.hapus":"perlu_perkenan","tetapan.kemas":"perlu_perkenan","gerak.laporan":"perlu_perkenan"};
  function action(tindakan,muatan,approved=false){
    if(!approved && policy[tindakan]==="perlu_perkenan"){
      let p=pending().find(x=>x.tindakan===tindakan && JSON.stringify(x.muatan)===JSON.stringify(muatan));
      if(!p){
        p={id:id(),tindakan,muatan,sebab:"Sahkan perubahan dalam sesi demo",status:"menunggu"};
        approvals.unshift(p);
        log(tindakan,"Menanti keputusan","menunggu");
      }
      return {status:"menunggu_perkenan",perkenan:p,pesanan:"Permintaan direkodkan."};
    }
    const item={...muatan,id:id()};
    switch(tindakan){
      case "tugasan.cipta":tasks.unshift({...item,status:"terbuka"});break;
      case "tugasan.selesai":tasks.find(t=>t.id===muatan.id).status="selesai";break;
      case "acara.cipta":events.push(item);events.sort((a,b)=>a.mula.localeCompare(b.mula));break;
      case "gerak.laporan":
        item.tajuk="Laporan harian · "+date();
        item.isi=open().map(t=>t.tajuk).join(" · ")||"Semua tugasan selesai.";
        item.tag="GERAK";
        // A report becomes a note only after approval.
      case "nota.cipta":notes.unshift({...item,dikemas_kini:now()});break;
      case "tugasan.hapus":
      case "nota.hapus":{
        const list=tindakan==="nota.hapus"?notes:tasks;
        const index=list.findIndex(x=>x.id===muatan.id);
        if(index>=0)list.splice(index,1);
        break;
      }
      case "tetapan.kemas":
        for(const [key,value] of Object.entries(muatan.tetapan)) if(Object.hasOwn(settings,key))settings[key]=String(value);
        break;
      default:throw Error("Arahan tidak tersedia.");
    }
    log(tindakan,item.tajuk||"Perubahan disimpan dalam sesi ini");
    return {status:"selesai",pesanan:"Selesai."};
  }
  action("gerak.laporan",{destinasi:"Khazanah",laporan:"Tugasan hari ini"});
  const messages=[{peranan:"tuah",isi:"Salam sejahtera. Cuba **Susun keutamaan**, **Jadual hari ini** atau **Tambah tugasan: Semak invois**. Saya juga boleh simpan nota melalui **Nota: idea projek**."}];
  function answer(q){
    const match=q.match(/^(?:tambah |simpan )?(tugasan|nota|task|note)\s*:\s*(.+)/i);
    if(match){
      const note=/nota|note/i.test(match[1]);
      action(note?"nota.cipta":"tugasan.cipta",{tajuk:match[2].slice(0,100),isi:match[2],tag:"Warkah",keutamaan:"sederhana"});
      return "Disimpan dalam **"+(note?"Khazanah":"Amanah")+"**.";
    }
    if(/jadual|schedule|acara|meeting/i.test(q))return today().map(a=>"- "+a.mula.slice(11,16)+" · "+a.tajuk).join("\n")||"Tiada acara hari ini.";
    if(/nota|khazanah|notes/i.test(q))return notes.map(n=>"- "+n.tajuk).join("\n")||"Tiada nota.";
    if(/tugas|utama|amanah|task|priorit|hari ini/i.test(q))return open().slice(0,3).map((t,i)=>(i+1)+". "+t.tajuk+" ("+t.keutamaan+")").join("\n")||"Semua tugasan selesai.";
    if(/gerak|automasi|n8n|benteng/i.test(q))return "Jalankan **gerak.laporan** dalam GERAK. Luluskan permintaan dalam Benteng untuk menyimpan laporan di Khazanah.";
    return "Salam, "+settings.panggilan+". Dalam demo ini, cuba tanya **Jadual hari ini**, **Senarai nota** atau **Susun keutamaan**.";
  }
  let semakan=null;
  window.demoAPI=async function(url,options={}){
    const [path,query]=url.split("?");
    const body=JSON.parse(options.body||"{}");
    if(path.startsWith("/api/perkenan/")){
      const p=pending().find(p=>p.id===Number(path.split("/")[3]));
      if(!p)throw Error("Permintaan telah diproses.");
      if(body.keputusan==="lulus")action(p.tindakan,p.muatan,true);
      else log(p.tindakan,"Permintaan ditolak","ditolak");
      p.status=body.keputusan;
      return p;
    }
    switch(path){
      case "/api/identiti":return identity;
      case "/api/statistik":return stats();
      case "/api/tugasan":return [...open(),...tasks.filter(t=>t.status==="selesai")];
      case "/api/waktu":return events;
      case "/api/khazanah":return notes;
      case "/api/tetapan":return settings;
      case "/api/tindakan":return action(body.tindakan,body.muatan);
      case "/api/perkenan":return query?pending():approvals;
      case "/api/audit":return audit.slice(0,40);
      case "/api/polisi":return {tindakan:policy,nota:"Semua perubahan hanya dalam sesi demo."};
      case "/api/taklimat":return {
        masa:{zon_waktu:zone,jam:clock(),tarikh_melayu:new Date().toLocaleDateString("ms-MY",{timeZone:zone,dateStyle:"long"})},
        salam:settings.panggilan+", ada "+open().length+" tugasan terbuka dan "+today().length+" acara hari ini.",
        tugasan_tertunggak:open(),jadual_hari_ini:today(),
        peribahasa:settings.peribahasa_harian==="true"?{peribahasa:"Sedikit-sedikit, lama-lama menjadi bukit.",maksud:"Usaha kecil yang berterusan membuahkan hasil."}:null,
        cuaca:settings.cuaca_aktif==="true"?{status:"ok",suhu_c:29,keadaan:"Berawan",kelembapan:78,terasa_c:32,sumber:"Simulasi",masa_pemerhatian:"Data contoh"}:{sebab:"Dimatikan dalam Istiadat."},
        sumber:["Jam Malaysia","Tugasan, nota dan jadual sesi ini"],had:["Model AI, cuaca langsung dan n8n","Muat semula halaman untuk menetapkan semula demo."]};
      case "/api/warkah":
        if(!body.mesej)return {status:{sedia:true},mesej:messages};
        messages.push({peranan:"pengguna",isi:body.mesej});
        await new Promise(resolve=>setTimeout(resolve,420));
        const balasan=answer(body.mesej);
        messages.push({peranan:"tuah",isi:balasan});
        return {status:"selesai",balasan};
      case "/api/gerak/status":
        if(query)semakan={ok:true,masa:clock()};
        return {token_ditetapkan:true,url:"Simulasi dalam pelayar",timeout_s:5,semakan,nota:"Tiada data dihantar ke n8n.",arahan:[
          ["gerak.ping","Uji denyutan simulasi"],["gerak.statistik","Semak statistik sesi"],["gerak.laporan","Simpan laporan tugasan di Khazanah melalui Benteng"]
        ].map(([command,keterangan])=>({command,keterangan,status:"aktif",risiko:policy[command]||"auto"}))};
      case "/api/gerak/arahan":
        if(body.command==="gerak.laporan")return action(body.command,{destinasi:"Khazanah",laporan:"Tugasan hari ini"});
        log(body.command,"Simulasi GERAK");
        return {status:"selesai",pesanan:"Simulasi selesai.",hasil:body.command==="gerak.ping"?{ok:true,masa:clock(),mod:"demo"}:stats()};
      case "/api/suara/keadaan":return {};
      default:throw Error("Modul tidak tersedia dalam demo.");
    }
  };
})();
