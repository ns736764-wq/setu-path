import React, {useState} from "react";
import {BookmarkCheck, Compass, FileText, Globe, GraduationCap, LogIn, User, SlidersHorizontal} from "lucide-react";
import {landingCopy} from "./landingCopy";
import ThemeSelect from "./ThemeSelect";
import "./landing.css";

export default function Landing({lang, languages, setLang, profile, Fields, apply, signedIn, openAccount, lite=false}) {
  const c = landingCopy(lang);
  const [draft, setDraft] = useState({});
  const features = [
    [Compass, c.find, c.filters, c.explore, "discover"],
    [FileText, c.understand, c.files, c.notice, "notice"],
    [BookmarkCheck, c.prepare, c.save, c.checklist, "tracker"],
  ];
  return <div className="landing" lang={lang}>
    <header className="lp-bar"><div className="lp-width lp-nav">
      <a href="./" className="lp-brand"><GraduationCap aria-hidden="true"/>Setu<span>Path</span></a>
      <nav aria-label="SetuPath"><a href="?view=discover">{c.explore}</a><a href="?view=notice">{c.notice}</a><a href="?view=tracker">{c.checklist}</a></nav>
      <div className="lp-header-actions">
        <ThemeSelect
          compact
          lite={lite}
          ariaLabel="Language / भाषा"
          prefixIcon={<Globe size={16} />}
          value={lang}
          options={Object.entries(languages).map(([key,name])=>({value:key,label:name}))}
          onChange={setLang}
        />
        <button type="button" className="lp-primary lp-login" onClick={openAccount}>
          {signedIn?<User size={16} aria-hidden="true"/>:<LogIn size={16} aria-hidden="true"/>}
          {signedIn?c.account:c.signIn}
        </button>
      </div>
    </div></header>
    <main className="lp-width">
      <section className="lp-hero" aria-labelledby="lp-title">
        <div><h1 id="lp-title">{c.headline}</h1><p>{c.intro}</p>
          <div className="lp-actions"><a className="lp-primary" href="?view=discover">{c.opportunities}</a><a className="lp-secondary" href="?view=notice">{c.simplify}</a></div>
        </div>
        <div className="lp-mount"><form className="lp-matcher" onSubmit={e=>{e.preventDefault();apply(draft);}}>
          <h2><SlidersHorizontal aria-hidden="true"/>{c.matcher}</h2>
          <div className="lp-fields"><Fields lite={lite} profile={{...profile,...draft}} update={patch=>setDraft(previous=>({...previous,...patch}))}/></div>
          <button type="submit" className="lp-match">{c.match}</button>
        </form></div>
      </section>
      <section className="lp-help" aria-labelledby="lp-help-title"><h2 id="lp-help-title">{c.help}</h2>
        <div className="lp-features">{features.map(([Icon,title,body,action,view])=><article key={view}>
          <Icon aria-hidden="true"/><h3>{title}</h3><p>{body}</p><a href={"?view="+view}>{action}</a>
        </article>)}</div>
      </section>
      <section className="lp-close"><h2>{c.next}</h2><a className="lp-primary" href="?view=discover">{c.opportunities}</a></section>
    </main>
    <footer className="lp-footer"><div className="lp-width lp-footer-inner">
      <strong>SetuPath · PS 06</strong>
      <span>{lang === "hi" ? "भारत के विद्यार्थियों के लिए निःशुल्क अवसर खोज और मार्गदर्शन" : lang === "mr" ? "भारतातील विद्यार्थ्यांसाठी मोफत संधी शोध व मार्गदर्शन" : "Free opportunity discovery and plain-language guides for students across India"}</span>
    </div></footer>
  </div>;
}
