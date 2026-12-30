/* Portal palettes. Keep artwork, game embeds and form values intact. */
(function(){
 'use strict';
 if(window.self!==window.top||document.getElementById('sovaThemeStyle'))return;
 const root=document.documentElement,key='sova.portal.theme.v1';
 const path=location.pathname.split('/').pop()||'index.html';
 const tone=/calculat|helper|kopilka|planner/.test(path)?'blue':/^(heroes|hero-)/.test(path)?'violet':/^expert/.test(path)?'mint':/^pet/.test(path)?'rose':/^(gear|exclusive-gear)/.test(path)?'ice':/^(state-58|join-58)/.test(path)?'coral':/^(creative|ogonek)/.test(path)?'orchid':/^sova58/.test(path)?'lavender':/mail/.test(path)?'blue':/^index/.test(path)?'ice':/^(other|build|furnace|troops|faq|research|resources|island|exploration|alliance\.html)/.test(path)?'peach':/^news/.test(path)?'orchid':'amber';
 const style=document.createElement('style');
 style.id='sovaThemeStyle';
 style.textContent=`
@layer sovaWinterPalette{
@media screen{
html[data-winter]{
 --wp-base:#0d1228;--wp-paper:#171f38;--wp-pane:#101c35;--wp-ink:#f3f8ff;--wp-title:#fff0d3;
 --wp-ice:#57eaff;--wp-violet:#be8bff;--wp-rose:#ff9bd0;--wp-mint:#65ffbc;--wp-peach:#ffae72;--wp-blue:#7299ff;--wp-gold:#ffd68b;--wp-orchid:#f052ef;
 --wp-highlight:#fff1d626;--wp-shadow:#03041e91;--wp-aurora:#35204d;--wp-haze:#0b2850;--wp-line:#9db9ef66;
 color-scheme:dark!important;
}
html[data-winter=day]{
 --wp-base:#f1edf8;--wp-paper:#fcfaff;--wp-pane:#f6f1fc;--wp-ink:#30243f;--wp-title:#644965;
 --wp-ice:#72cdeb;--wp-violet:#ba9be8;--wp-rose:#efacd4;--wp-mint:#9ce5c9;--wp-peach:#edb19b;--wp-blue:#a2b9f5;--wp-gold:#e6bb72;--wp-orchid:#d4a0e3;
 --wp-highlight:#fffaf0f0;--wp-shadow:#61417c24;--wp-aurora:#f5e3ee;--wp-haze:#ddeaf9;--wp-line:#76628b66;
 color-scheme:light!important;
}
html[data-winter] body{--wp-accent:var(--wp-${tone})}
html[data-winter],html[data-winter] body{
 background:radial-gradient(ellipse at 90% 0,var(--wp-haze),transparent 55%),radial-gradient(ellipse at 5% 22%,var(--wp-aurora),transparent 58%),var(--wp-base)!important;
 color:var(--wp-ink)!important;
}
html[data-winter] body :is(.night-neon-spectrum,.site-cosmic-background-v442,.winter-photo-decor-v40),
html[data-winter] body::before,html[data-winter] body::after{display:none!important}
body :is(#appMain,.route-page,.page,.main,.modern-home-v424,.guide-page-v69,.calc-hub,.state58-wrap,.wrap,.jero-page,.pet-detail-page,.pets-redesign,.sova-book-spread,.sova-events-spread,.sova-heroes-spread){
 background:transparent!important;box-shadow:none!important;border-color:transparent!important
}
body :is(.sova-book-spread,.sova-events-spread,.sova-heroes-spread,.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.nav-wrap,#appMain,.route-page)::before,
body :is(.sova-book-spread,.sova-events-spread,.sova-heroes-spread,.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.nav-wrap,#appMain,.route-page)::after{background:none!important;box-shadow:none!important}
body :is(.nav-wrap,.mobile-topbar,.mobile-bottom-v424,.header,.header-inner,.sova-guide-topnav-v1,.bm-guide-nav,.site-search-results-v426,.site-search-box-v426,.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.modern-panel-v424,.guide-section,.section-content,.jero-section,.pet-detail-panel,.panel,.card,.toc,.aside-guide,.mobile-guide,.calc-hub-group,.guide-fold-body-v414,.intro-card,.guide-quick,.section-frame,.pet-stage,.pet-stage-inner,.event-group-v522,.state58-card,.state58-history-card,.build-stage,.mini-card,.related-guide-card-v625,.bm-home-whats-new,.sova-book-news,.sova-book-tools,.sova-book-appendix,.bm-home-guide-links,.sova-events-changes-v1,.calc-hub-card,.modern-topic-card-v424,.battle-fact,.jero-stat,.jero-skill,.guide-callout,.simple-furnace-details,.calc-total-v378,.calc-note-v378,.simple-furnace-route,.calc-route-v378,.fire-building-sum,.site-back-nav,.pet-detail-hero,.jero-hero){
 background:linear-gradient(135deg,color-mix(in srgb,var(--wp-accent) 9%,var(--wp-paper)),var(--wp-paper) 52%,var(--wp-pane))!important;
 border-color:var(--wp-line)!important;box-shadow:0 6px 20px var(--wp-shadow),inset 0 1px var(--wp-highlight)!important
}
body :is(.sova-book-news,.sova-book-tools,.sova-book-appendix,.bm-home-guide-links,.bm-home-whats-new,.calc-hub-card,.guide-nav-card,.sova-heroes-leaf,.sova-events-leaf,.section-frame,.state58-card,.pet-stage,.build-stage,.jero-section,.panel,.card,.modern-topic-card-v424,.pet-detail-panel,.site-search-box-v426){
 border-color:var(--wp-accent)!important;
 box-shadow:inset 0 0 0 1px var(--wp-highlight),inset 0 0 16px color-mix(in srgb,var(--wp-accent) 14%,transparent),0 0 0 1px var(--wp-accent),0 0 12px color-mix(in srgb,var(--wp-accent) 37%,transparent),0 10px 24px var(--wp-shadow)!important
}
body :is(.sova-book-tools,[href*="calculat"],.calc-hub-card){--wp-accent:var(--wp-mint)}
body :is(.bm-home-guide-links,[href*="heroes"],[href*="expert"],.sova-hero-tab-v1){--wp-accent:var(--wp-violet)}
body :is(.bm-home-whats-new,[href*="pets"],[href*="creative"]){--wp-accent:var(--wp-rose)}
body :is(.sova-book-appendix,[href*="gear"],[href*="other"]){--wp-accent:var(--wp-gold)}
body [href*="state-"]{--wp-accent:var(--wp-blue)}
body [href*="buildings"]{--wp-accent:var(--wp-peach)}
body [href*="events"]{--wp-accent:var(--wp-ice)}
body :is(.route-link,.bm-guide-nav a,.sova-book-tool-list a,.sova-book-news-row,.bm-whats-new-link,.modern-list-v424 a,.mobile-bottom-v424 a,.topic-pill,.event-jump-links-v1 a,.guide-quick a,.bear-page-links a,.sova-library-jumps a,.jero-nav a,.guide-fold-summary-v414,.section-heading,.calc-hub-head,.calc-hub-open,.calc-route-head-v378,.event-group-head-v522,.pet-stage-title,.sova-hero-tab-v1,.jero-chip,.step,.segmented,.btn,th,td,table,input:not([type=checkbox],[type=radio],[type=range],[type=image]),textarea,select,option){
 background:color-mix(in srgb,var(--wp-accent) 7%,var(--wp-pane))!important;border-color:var(--wp-line)!important;box-shadow:none!important
}
body :is(.route-link,.bm-guide-nav a,.sova-book-tool-list a,.topic-pill,.sova-hero-tab-v1){box-shadow:inset 3px 0 var(--wp-accent)!important}
body :is(.route-link.active,.bm-guide-nav a.active,.segmented .active,.step.active,[aria-selected=true],button[aria-pressed=true],.route-link:hover,.calc-hub-card:hover,.sova-book-tool-list a:hover,.bm-guide-nav a:hover){
 background:color-mix(in srgb,var(--wp-accent) 29%,var(--wp-pane))!important;border-color:var(--wp-accent)!important;box-shadow:inset 0 0 0 1px var(--wp-accent),0 0 12px color-mix(in srgb,var(--wp-accent) 35%,transparent)!important
}
body :is(main,.nav-wrap,.header,.mobile-topbar,.mobile-bottom-v424,.bm-guide-nav,.sova-guide-topnav-v1,.site-back-nav,.wrap,.page),
body :is(main,.nav-wrap,.header,.mobile-topbar,.mobile-bottom-v424,.bm-guide-nav,.sova-guide-topnav-v1,.site-back-nav,.wrap,.page) :where(a,span,p,h1,h2,h3,h4,h5,h6,div,strong,b,em,i,small,li,ul,ol,label,button,table,td,th,summary,details,input,textarea,select,option,output,section,article,aside,header,footer,dt,dd,figcaption){
 color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important
}
body :is(main,.wrap,.page) :is(h1,h2,h3,.summary-title,.guide-fold-title-v414,.kicker,.jero-kicker,.calc-hub-kicker){color:var(--wp-title)!important}
body :is(.event-banner,.guide-nav-card,.ogonek-feature-link,.home-portal-hero-v1016,.banner-content,.event-card-caption-v1) :is(span,h1,h2,h3,p,strong,div,small,b),body .event-card-caption-v1{color:#fff!important;text-shadow:0 1px 4px #000,0 1px 8px #000!important}
body .site-search-input-v426::placeholder{color:var(--wp-ink)!important;opacity:.76!important}
body .site-search-box-v426{padding-inline-end:52px!important;position:relative!important;box-sizing:border-box!important}
body .site-search-box-v426 .site-search-clear-v426{right:47px!important}
body :is(.site-search-v426,.site-search-box-v426 input,.breadcrumbs-v409,.jero-crumbs){background:transparent!important;box-shadow:none!important}
body :is(.home-svs-guide-v1128,.home-svs-stage-v1128,.home-utility-v1025,.home-more-title-v1025,.home-extra-toggle-v1,.home-bear-calc-btn-v780,.home-join58-v1,.home-bear-calc-v780,.sova-book-footer-top,.home-svs-days-v1128 span,.home-svs-footer-v1128 a,.calc-book-index a,.calc-hub-foot,.sova-events-change-grid-v1 a,.events-groups-v522,.sova-hero-task-bookmarks-v1 a,.copy-block-v409,.related-guides-head-v625,.build-intro,.build-note,.state58-invite-v1,.pets-index a,.pets-head-count a,.pet-book-index a,.pet-redesign-section,.pet-section-heading,.pet-detail-open,.pets-inline-note,.pet-detail-metrics span,.pet-detail-tag,.pet-detail-footnote,.pet-detail-table,.pet-detail-crumb,.elite-masthead,.elite-specialty,.jero-quick>*,.jero-nav,.jero-note,.jero-gear-skill,.jero-mode,.jero-box,.jero-source-link,.jero-back,.jero-verdict,.site-back-nav a,.mast,.test,.wrap .hero,.wrap button,.wrap summary,.illustration-note,.bulk-panel,.tinytag,.selection-result,.miniResult,.details,.detailbody,.tool-panel,.bigTotal,.metric,.setpanel,.setstat,.notice,.optimizer,.opt-result,.helper,.number,.bear-page-links,.section-content details,.section-content summary,.section-content nav,.section-content a,.guide-quick-steps li,.guide-quick-check,.toc a,.sova-guide-topnav-v1 a,.view-mode-v622 button,.add-shortcut-v631){
 background:linear-gradient(115deg,var(--wp-pane),color-mix(in srgb,var(--wp-accent) 10%,var(--wp-paper)))!important;
 border-color:var(--wp-line)!important;box-shadow:inset 0 1px var(--wp-highlight)!important
}
body :is(.wp-bar,.wp-bar span,.breadcrumbs-v409 a,.sova-events-change-grid-v1 time,.sova-guide-topnav-v1 a,.sova-guide-topnav-v1 span,.site-search-box-v426 input){color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important}
body .sova-guide-cover-v1 :is(h1,h2,span,div),body .event-banner .banner-event-name,body .ogonek-news-feature .ogonek-news-caption,body .ogonek-news-feature .ogonek-news-caption *,body .guide-nav-card .event-card-caption-v1,body .guide-nav-card .event-card-caption-v1 *{color:white!important;-webkit-text-fill-color:white!important;text-shadow:0 2px 6px #000!important}
body .wrap :is(button.active,button[aria-pressed=true]),body .wrap .btn.primary{background:var(--wp-accent)!important;color:#142340!important}
body .wrap .btn.danger,body .wrap .input-error{color:var(--wp-danger)!important}
html[data-winter]{--wp-danger:#ff9daf}
html[data-winter=day]{--wp-danger:#992038}
body :is(.site-search-icon-v426,.site-search-clear-v426){background:none!important;color:var(--wp-ink)!important;box-shadow:none!important}
body :is(.pair-toc,.pair-toc-toggle,.pair-toc-links,.pair-toc-links a,.related-guides-v625,.view-mode-v622,.view-mode-v622 button,.guide-fold-toolbar-v414,.guide-fold-toolbar-v414 button,.guide-fold-action-v414,.site-photo-card figcaption,.mobile-guide details,.mobile-guide summary,.mobile-guide nav,.mobile-guide a,.footnote,.home-svs-prep-v1128,.home-svs-days-v1128 button,.home-svs-stage-heading-v1128 span,.home-more-visible-v1025,.modern-home-footer-v424,.bm-home-ogonek-under-news,.bm-svs-calculator-leaf,.bm-svs-calculator-leaf a,.bm-home-bear-guide-page,.bm-home-bear-guide-page a,.left-space,.ally-task-list li,.ally-icon-label,.savebox,.sova-search-panel,.sova-search-quick button,.sova-search-hits a,.sova-search-options,.sova-search-output,#bm-sticky-contents-v1,#bm-sticky-contents-v1 button,.bm-sticky-links,.bm-sticky-links a,.to-top,.back-to-top,.sova-search-switches button,.sova-search-result-count){
 background:var(--wp-paper)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important;box-shadow:0 2px 6px var(--wp-shadow)!important
}
body :is(.sova-search-panel,#bm-sticky-contents-v1,.view-mode-v622,.mobile-guide,.pair-toc) :is(span,a,h2,small,b,button,strong,label,summary){color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important}
body :is(.north-read>span,.home-stamped-img-v441+span){color:#412006!important;-webkit-text-fill-color:currentColor!important}
body[data-bm-calc-journal] :is(.ec-shell,.ec-hero,.ec-panel,.ec-panel-head,.ec-simple-steps>*,.ec-simple-hint,.ec-result,.ec-source,.ec-status,.ec-xp-value,.ec-xp-message,.ec-info-details,.ec-note,.ec-fold,.ec-secondary,.ec-primary,.ec-stock-grid label,.top,.helper-guide-link,.chip,.tabs,.march,.rank-item,.priority-box,.owned-box,.owned-entry,.note,.summary,.item,.day,.metric,.owl-talk-bubble,.reco,.callout,.mobileDock,.dockBtn,.result,.targetInput,.portal-back,.out){
 background:var(--wp-paper)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important;box-shadow:0 2px 6px var(--wp-shadow)!important
}
body :is(.home-svs-days-v1128 button.active,.home-svs-days-v1128 button[aria-pressed=true],.ec-primary,.tabs button.active,.day.active,.chip.active,.view-mode-v622 button.active,.sova-search-switches button[aria-pressed=true]){
 background:var(--wp-accent)!important;color:#142340!important
}
/* Legacy sections with independent, fixed backgrounds. Keep layout and illustration layers. */
html[data-winter] body :is(
 #appMain>.crumbs,#appMain>.intro,#appMain>.section,#appMain>.stats,#copy>.tip,
 #ecBreakdown>.ec-step-card,#ecItems>.ec-item,.actions>.resetAll,.ag-badges>.ag-badge,.ag-grid>.skill,
 .ag-quick>div,.ag-sec>.ag-alert,.ag-topics>a,.ag>.ag-back,.ag>.ag-hero,
 .ag>.ag-name,.ag>.ag-sec,.ag>.ag-sub,.alliance-toc-links>a,.alliance-toc-panel>.ag-toc-toggle,
 .anon-comments-actions-v557>.anon-comments-submit-v557,.anon-comments-head-v557>.anon-comments-count-v557,.anon-emoji-pane-v565>.anon-emoji-btn-v565,.anon-emoji-tabs-v565>.anon-emoji-tab-v565,.answer-row>.message,
 .art>.zoom,.author-card-v1171>.glyph,.author-cards-v1171>.author-card-v1171,.author-page-v1171>.author-copyright-v1171,.author-page-v1171>.author-section-v1171,
 .awardplate>.awardseal,.ba-badges>.ba-badge,.ba-grid>.skill,.ba-quick>div,.ba-sec>.ba-alert,
 .ba>.ba-back,.ba>.ba-hero,.ba>.ba-name,.ba>.ba-sec,.ba>.ba-sub,
 .backbar>.backbutton,.ball-button>.tap,.bm-ec-stock-v1>summary,.bm-news-return-wrap-v1166>.bm-news-return-v1166,.brand>.brandmark,
 .btnrow>#rebuild,.building-card>.building-open,.building-grid>.building-card,.building-group>.extra-note,.building-group>.fc15-tab,
 .building-list-grid>.building-info-card,.card>.chief-simple-more,.card>.crop,.card>.help,.card>.hero-count,
 .card>.option,.card>.status,.card>.viewer,.cc-play-tools>.cc-play-button,.certificates>.certificate,
 .chat>.chat-toolbar,.chat>.foot,.chat>.ogonek-progress,.cheat-answer-v641>.cheat-answer-text-v641,.cheat-answer-v641>.cheat-copy-v641,
 .cheat-card-head-v582>.cheat-card-icon-v582,.cheat-card-head-v582>.cheat-num-v641,.cheat-card-v582>.cheat-open-v582,.cheat-qa-v641>.cheat-answer-v641,.cheat-qa-v641>summary,
 .cheats-filter-v582>button,.cheats-grid-v582>.cheat-card-v582,.cheats-hero-links-v641>a,.cheats-hero-v582>.cheats-kicker-v582,.cheats-shell-v582>.cheat-finder-v641,
 .cheats-shell-v582>.cheats-footer-v582,.cheats-shell-v582>.cheats-hero-v582,.chief-simple-more>.result-note,.code-grid>div,.combo-chain-v374>.combo-go-v374,
 .combo-chain-v374>div,.compare>.nothing,.costs>.total,.costs>div,.creative-amoress-figure-v365>figcaption,
 .creative-card-stats-v367>.creative-card-like-v367,.creative-poem-like-v354>.news-like-button,.creative-song-lyrics-text-v396>.creative-song-chorus-v396,.creative-song-lyrics-v396>.creative-song-lyrics-head-v396,.creative-song-player-title-v396>.creative-song-disc-v396,
 .creative-song-stats-v396>.news-like-button,.creative-song-tags-v396>span,.creative-v349-article>.creative-boss-text-v372,.creative-v349-article>.creative-song-head-v396,.creative-v349-article>.creative-song-lyrics-v396,
 .creative-v349-article>.creative-song-player-v396,.creative-v349-article>.creative-v349-back,.creative-v349-article>.creative-v349-head,.creative-v349-article>.creative-v349-text,.crumbs>a,
 .cy-badges>.cy-badge,.cy-grid>.skill,.cy-quick>div,.cy-sec>.cy-alert,.cy>.cy-back,
 .cy>.cy-hero,.cy>.cy-name,.cy>.cy-sec,.cy>.cy-sub,.dedication>.awardplate,
 .ec-chips>.ec-chip,.ec-fold>.ec-subtle-note,.ec-fold>summary,.ec-info-details>summary,.ec-item-grid>.ec-pair-head,
 .ec-xp-fields>label,.editors>.shell,.emoji>.iconfallback,.entries>.entry,.epic-box>.epic-source-link,
 .epic-kicker>.epic-chip,.epic-nav>a,.epic-page>.epic-back,.epic-page>.epic-crumbs,.epic-page>.epic-foot,
 .epic-page>.epic-hero,.epic-page>.epic-section,.epic-page>.polar-masthead,.epic-page>.secret-masthead,.epic-quick>div,
 .epic-section>.epic-box,.epic-skill-grid>.epic-skill,.epic-skill>.epic-source-link,.epic-stats>.epic-stat,.error-404-card-v410>.error-404-action-v410,
 .exchange>.guest-followup,.exchange>.host-followup,.experts-clean>.experts-note,.f130-tabs>.f130-tab,.f130-wrap>.building-group,
 .fa-badges>.fa-badge,.fa-grid>.skill,.fa-quick>div,.fa-sec>.fa-alert,.fa>.fa-back,
 .fa>.fa-hero,.fa>.fa-name,.fa>.fa-sec,.fa>.fa-sub,.faq-card>.faq-answer,
 .faq-card>summary,.faq-wrap>.faq-note,.faq-wrap>.owl-quick-tools,.fc15-path>.fc15-step,.fc15-tabs>.fc15-tab,
 .fc15-wrap>.building-group,.fc510-path>.fc510-step,.fc510-tabs>.fc510-tab,.fc510-wrap>.building-group,.fire-building-cards>.fire-building-card,
 .flaggrid>.flag,.fortune-site-nav>a,.foundry-wrap>.foundry-note,.ft-rewards>.note,.ga-badges>.ga-badge,
 .ga-grid>.skill,.ga-quick>div,.ga-sec>.ga-alert,.ga>.ga-back,.ga>.ga-hero,
 .ga>.ga-name,.ga>.ga-sec,.ga>.ga-sub,.gen-acc>summary,.gen-book-numbers>a,
 .gen-book-rarity>a,.gen-info-strips>.gen-info-strip,.gen-new-tags>.gen-new-tag,.gen-page-grid>.gen-hero-card,.gen-title>.sova-stage-action,
 .gen-title>span,.grid3>.field,.guest-head>.guest-card,.guest-invite>strong,.guide-faq-v409>div,
 .guide-faq-v409>summary,.guide-fold-body-v414>.guide-note,.guide-fold-body-v414>.rule,.guide-fold-body-v414>.sp-picker,.guide-fold-body-v414>.strike-tip-v382,
 .guide-fold-body-v414>.strike-warning-v382,.guide-page-v69>.guide-back-link,.guide-page-v69>.mp-contents,.guide-page-v69>.sp-contents,.guide-page-v69>.sp-intro,
 .guide-page-v69>.sp-sources,.heading>.num,.hero-count>.calc-helper-explanation,.hero-gens-page>.gen-back,.hero-gens-page>.gen-page-hero,
 .hero-visual>.hero-note,.hero>.book-leaf,.hg-badges>.hg-badge,.hg-grid>.skill,.hg-quick>div,
 .hg-sec>.hg-alert,.hg>.hg-back,.hg>.hg-hero,.hg>.hg-name,.hg>.hg-sec,
 .hg>.hg-sub,.home-join58-v1>.home-join58-emblem,.home-svs-head-v1128>.home-svs-emblem-v1128,.hp>.hero-grade,.ice-knowledge-panel-v1137>a,
 .ice-knowledge-side-v1137>.ice-knowledge-panel-v1137,.interview-link>.edition,.interview-link>.open,.interviews>.guest-invite,
 .interviews>.interview-card,.intro-card>.bia-compact,.intro-card>.castle-compact,.intro-card>.endless-short,.intro-card>.ff-skill-route,
 .intro-card>.forts-short,.intro-card>.prestige-short,.intro-card>.tundra-compact,.items>.item,.items>.stockrow,
 .jero-priority>div,.jero-sources>a,.join58-actions>.join58-btn,.join58-grid>a,.join58-grid>article,
 .join58-panel>.join58-share,.join58>.join58-hero,.join58>.join58-panel,.justus-progression>summary,.ka-badges>.ka-badge,
 .ka-grid>.skill,.ka-quick>div,.ka-sec>.ka-alert,.ka>.ka-back,.ka>.ka-hero,
 .ka>.ka-name,.ka>.ka-sec,.ka>.ka-sub,.kb-clean-grid-v920>.kb-clean-card-v920,.kb-clean-v920>.kb-clean-group-v920,
 .layout>.card,.layout>.sidebar,.left>.sova-scanner-invite,.legacy-subnav>a,.legend>.lg-bad,
 .legend>.lg-blue,.legend>.lg-good,.legend>.lg-warn,.mag-album-copy>.mag-album-cta,.mag-edition>.mag-colophon,
 .mag-edition>.mag-contents,.mag-edition>.mag-gallery,.mag-edition>.mag-music,.mag-edition>.mag-submit,.mag-music>.mag-album,
 .mag-submit>a,.mag-tv-broadcast>.tv-feature-58,.mag-vinyl>span,.mag-works-grid>.mag-work,.main>.new-event-heading,
 .materials>.material,.media-grid>.v8-media,.meta>span,.milestones>.milestone,.milestones>button,
 .mp-check>.mp-reset,.mp-group>.mp-check,.mp-nav-grid>a,.mp-topic>.mp-more,.navigation>.nav,
 .needgrid>.need,.news-category-grid>.bm-ru-dec21-card,.news-category-grid>.news-category-card,.news-like-wrap>.news-like-button,.news-page-heading>.news-kicker,
 .news-shell>.creative-v349-article,.news-shell>.news-page-heading,.news-shell>.wf-new-head,.news-shell>.wf-new-note,.news-shell>.wfix-paper-ticker,
 .ogonek-farewell-actions>.ogonek-final-like,.ogonek-farewell>.ogonek-farewell-crystal,.ogonek-new-marker-v1201>span,.ogonek-progress>.ogonek-progress-dot,.orders-swap-v374>div,
 .overview-actions>.overview-action,.overview-grid>.overview-card,.overview-toc>a,.owl-faq-filters>button,.owl-formula>.stamp-mark,
 .owned-box>.owned-wrap,.owned-wrap>.owned-extras,.page>.chat,.page>.guest-head,.page>.stage,
 .page>.topbar,.pair-toc>.pair-extra,.panel>.advice,.panel>.quick,.panel>.research,
 .panel>.result,.panel>.stockhint,.panel>.trust,.panel>.v3-tools,.panel>.v5-banner,
 .panel>.v6-summary,.pet-card-grid>.pet-catalog-card,.pet-catalog-card>summary,.pet-detail-crumb>a,.pet-detail-page>.pet-detail-crumb,
 .pet-explain-grid>.pet-feature,.pet-redesign-section>.pets-chain,.pet-redesign-section>.pets-tip,.pet-stage-title>.sova-stage-action,.pets-head-count>span,
 .pets-redesign>.pets-source,.priority-grid>.priority-card,.progress-grid>.progress-card,.question-row>.message,.questions>details,
 .quicknav>a,.reigns>.reign,.research-grid>.research-card,.research>.v3-calc,.research>.v8-media,
 .research>.v9-callout,.result>.status,.reward-grid>.reward,.rm-badges>.rm-badge,.rm-grid>.skill,
 .rm-quick>div,.rm>.rm-back,.rm>.rm-hero,.rm>.rm-name,.rm>.rm-sec,
 .rm>.rm-sub,.ro-badges>.ro-badge,.ro-grid>.skill,.ro-quick>div,.ro-sec>.ro-alert,
 .ro>.ro-back,.ro>.ro-hero,.ro>.ro-name,.ro>.ro-sec,.ro>.ro-sub,
 .route-page>.footer,.route-page>.furnace-compact-heading,.route-page>.news-shell,.route-page>.page-heading-v424,.route-page>.pair-heading,
 .route-page>.pair-layout,.route-page>.transfer-heading,.row>#clear,.row>#copy,.row>.field,
 .rule-grid>.rule,.section-content>.ac-important,.section-content>.ac-tip,.section-content>.ac-warning,.section-content>.endless-short,
 .section-content>.gina-card,.section-content>.note,.section-content>.prestige-short,.section-content>.rule,.section-content>.siege-note,
 .section-content>.svstock,.section-head>.mini-badge,.section-quick>.section-quick-label,.section-toggle-wrap>.section-toggle,.section>.chapter-heading,
 .sectiontitle>.row-head,.selected-needs>.empty-selected,.sender>.mark,.shell>.editor-letter,.shell>.hero,
 .shell>.player,.siege-steps>.siege-step,.simple>#csv,.slotgrid>.slot,.source-grid>.source-card,
 .sova-guide-cover-v1>.page-heading-v424,.sova-guide-neon-v1>.mobilebar,.sova-guide-table-scroll-v2>.justus-table,.sp-contents-links>a,.sp-links>a,
 .sp-penalties>article,.sp-picker>.sp-answer,.sp-role-grid>.sp-role,.sp-role>.sp-stat,.sp-two>.sp-role,
 .stage>.owl-card,.state58-links>a,.stats>.like,.stats>.stat,.step-title>.step-dot,
 .steps>div,.steps>span,.stockgrid>.stock,.stockrow>.glyph,.strike-grid-v382>.strike-card-v382,
 .summarygrid>.stat,.svitems>div,.svstock>div,.svtray>.svhint,.tabs>button,
 .tier-grid>.tier-card,.toolbar>#addOne,.toolbar>#resetCrop,.toolbar>#scanAll,.toolbar>#scanCrop,
 .topbar>.back,.topline>.resetDay,.trackbottom>.listen,.tracks>.track,.transfer-reading>.transfer-toc,
 .transfer-toc-links>a,.transfer-toc-slot>.transfer-toc,.transfer-toc>.transfer-toc-toggle,.transport>.round,.trio>.hp,
 .troop-grid>.troop-card,.troop-group>.counter-card,.troop-group>.troop-note,.troops-wrap>.troop-group,.troops-wrap>.troop-intro,
 .tv-chat-head>.tv-chat-avatar,.tv-ending>.tv-back,.tv-episode>.tv-chat,.tv-eyebrow>.tv-mini-live-mic,.tv-feature-58__stats>.tv-feature-58__like,
 .tv-feedback>.tv-feedback-like,.tv-hero>.tv-strip,.tv-pills>span,.tv-program-pages>.tv-ending,.tv-program-pages>.tv-episode,
 .tv-reading-layout>.tv-guide,.tv-special>.tv-disclaimer,.tv-stages>a,.tv-topline>.tv-onair,.ugu-book-entries>.ugu-book-entry,
 .update-article-card>.section-quick,.update-article-card>.update-expert-top,.update-article-card>.update-note,.update-article-card>.update-tip,.update-article-card>.update-warning,
 .update-date-grid>.update-date-card,.update-expert-badges>.update-expert-badge,.update-kicker>.update-kicker-badge,.update-meta>span,.update-news-20261019>.update-article-card,
 .update-news-20261019>.update-hero,.update-news-20261019>.update-overview,.update-overview>.overview-trust,.update-section-heading>.update-section-number,.update-skill-grid>.update-skill,
 .update-source-links>a,.update-source-row>.update-source-chip,.updates-day>.updates-tag,.updates-wrap>.updates-day,.v3-letter>figure,
 .v3-roles>article,.v3-steps>span,.v6-summary-grid>.jump,.v8-gallery>.v8-media,.v8-media>.v8-media-frame,
 .v9-catalog>.v8-media,.va-badges>.va-badge,.va-grid>.skill,.va-quick>div,.va-sec>.va-alert,
 .va>.va-back,.va>.va-hero,.va>.va-name,.va>.va-sec,.va>.va-sub,
 .wave-copy>.sova-stage-action,.wave-panel>.expert-row,.wave>summary,.weekly>div,.wf-archive-top-v1039>.wf-archive-seal-v1039,
 .wf-archive-top-v1039>span,.wf-new-body-main>.wf-new-story,.wf-new-head>.wf-new-kicker,.wf-new-nav>a,.wf-new-side>.wf-new-sidepanel,
 .wf-new-sidepanel>a,.wf-new-story>.anon-comments-v557,.wf-new-story>.wf-new-note,.wf-new-story>.wfx-stamp,.wfx-sealbar>.wfx-edition,
 .wfx-sealbar>.wfx-seal,.whitefox-card-stats-v557>.whitefox-card-stat-v557,.whitefox-elena-card-content>.wfx-archive-medal,.whitefox-head-stats-v557>.whitefox-head-like-v557,.whitefox-hero-cards>.whitefox-mini-card,
 .whitefox-index-card-badges-v557>.whitefox-index-badge-q-v557,.whitefox-index-card-badges-v557>.whitefox-index-badge-r-v557,.whitefox-index>.wfix-paper-ticker,.whitefox-index>.whitefox-publication-row,.whitefox-question-list-v557>.whitefox-question-v557,
 .whitefox-section-title>span,.whitefox-story-block>.anon-comments-v557,.whitefox-story-block>.wfx-stamp,.whitefox-story-block>.whitefox-romance-item-v557,.whitefox-story-head>.whitefox-kicker,
 .whitefox-story>.wfix-paper-ticker,.whitefox-story>.whitefox-story-block,.whitefox-story>.whitefox-story-head,.whitefox-story>.whitefox-story-signature,.whitefox-week42-jump-v558>.romance,
 .whitefox-week42-jump-v558>a,.wiki-gallery>.wiki-photo,.work-tabs>a,.wrap>.event,.wrap>.intro,
 .wrap>.section,.wrap>.tip,.wrap>a,a>.gear-material-bookmark,a>.gear-upgrade-number,
 a>.hero-generations-cta,body>.mobileDock,div>.gen-back,div>.polar-rally-clearance,div>.secret-duty,
 div>.section-status,h1>.author-plaque,h1>.tinytag,label>.ec-field-title,main>.section,
 main>.subtitle,nav>.current,p>.author-button-v1171,p>.mp-more,section>.reading,
 summary>.gen-chevron
){
 background:linear-gradient(125deg,var(--wp-paper),color-mix(in srgb,var(--wp-accent) 9%,var(--wp-pane)))!important;
 border-color:var(--wp-line)!important;color:var(--wp-ink)!important;
 -webkit-text-fill-color:currentColor!important;text-shadow:none!important;
}
html[data-winter] body :is(.sova-inline-menu-v1257,#mobileMenuToggle,.site-search-v426 .site-search-icon-v426,.site-search-v426 .site-search-clear-v426){
 background:var(--wp-pane)!important;color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;border-color:var(--wp-line)!important
}
html[data-winter] body :is(.eyebrow,.jero-crumbs,.crumb,.breadcrumbs,.subtitle,main time,main dt,main dd,main mark,main figcaption,.wp-bar span,.portal-nav a,.mobilebar a,.editors footer a,.editors .flag,.mobileDock button,.sova-guide-neon-v1 .sidebar a,.site-search-v426 button:not(#sovaTheme),.v3-search,.sidebar a){color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}
html[data-winter] body :is(main h1,main h1>span,.page-heading-v424>h1,.hero>h1,.hero>h1>span){color:var(--wp-title)!important;-webkit-text-fill-color:currentColor!important;background-image:none!important;text-shadow:none!important}
html[data-winter] body :is(.sova-guide-cover-v1,.event-banner,.cover-text,.mag-cover,.tv-hero,.hero-mini-caption,.art .fallback,.author-banner-label-v1171,.event-card-caption-v1,.ogonek-news-caption,.cover-caption,.coverplay) :is(h1,h2,h3,small,span,strong,p,div,a,b),html[data-winter] body :is(.hero-mini-caption,.cover-text,.cover-caption,.author-banner-label-v1171,.art .fallback,.coverplay){
 color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 3px #000,0 1px 7px #000!important
}
html[data-winter] body :is(.cover-text,.hero-mini-caption,.cover-caption,.author-banner-label-v1171,.event-card-caption-v1,.art .fallback,.coverplay){background:linear-gradient(#091430b8,#08122af5)!important}
html[data-winter] body :is(.wave-panel a,.expert-book-jump a,.expert-event-bookmarks a,.sidebar a,.portal-nav a,.breadcrumbs a,.wrap .primary,.toolbar button,.btnrow button,.row button,.simple button,.viewer-tip,.side-link,.v8-dialog-bar,.v8-dialog-content,.v8-note,.v8-reference,.v9-catalog,.v9-callout,.v9-name,.v9-condition,.v9-kind,.v3-filter,.v3-tools,.v3-search,.v3-calc,.entry,.detail-toggle,.slot,.selection-result,.steps>span,.steps>div,.section-heading button,.side-note,.flaggrid>*,.book-leaf,.faqtools button,.site-photo-card figcaption,.guide-quick-steps>li,.wrap .help,.crumbs a,.viewer-tip,.mobileDock,.mobileDock button,.intro-card .note,.guide-quick .guide-quick-jumps a,.chip,.hero-grade,.panel .status){
 background:var(--wp-pane)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important;-webkit-text-fill-color:currentColor!important
}
html[data-winter] body :is(.guide-quick-steps,.guide-quick-jumps,.guide-quick-jumps ul,.guide-quick-steps li,.guide-quick-jumps li,.guide-quick-jumps a,.guide-quick,.section-content,.sova-heroes-leaf){
 min-width:0!important;max-width:100%!important;box-sizing:border-box!important;overflow-wrap:anywhere!important
}
html[data-winter] .new-event-guide-v1 .guide-quick-steps{display:block!important;padding-inline-start:1.55em!important}
html[data-winter] .new-event-guide-v1 .guide-quick-steps li{white-space:normal!important;margin-bottom:.6em!important}
html[data-winter] body :is(.guide-quick-steps li,.section-content li)::marker{color:var(--wp-title)!important}
html[data-winter] body :is(.jero-rank,.wrap .primary,.tabs .active,.v3-filter.active,.v3-filter[aria-pressed=true],.wave[open]>summary,.slot.active,.slot.selected,.chip.active,.steps .active,.btn.primary,.pet-stage[open]>summary,.ec-chip.active,.tabs [aria-selected=true],.home-svs-days-v1128 button[aria-pressed=true],.hero-grade.active){
 background:color-mix(in srgb,var(--wp-accent) 31%,var(--wp-pane))!important;color:var(--wp-ink)!important;box-shadow:inset 0 0 0 2px var(--wp-accent)!important
}
html[data-winter] body :is(.jero-rank,.hero-grade){border:1px solid var(--wp-accent)!important}
html[data-winter] body main :is(input,textarea)::placeholder{color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;opacity:.78!important}
html[data-winter] body :is(main,.page,.nav-wrap) :is(a,button,summary,select,input,textarea):focus-visible{outline:2px solid var(--wp-title)!important;outline-offset:2px!important}
html[data-winter] body main :is(p,li,td) a:not([class]){text-decoration:underline!important;text-underline-offset:.17em}
/* Contents panels, calculator output and secondary navigation. */
html[data-winter] body :is(#transfer-toc-links a,#alliance-toc-links a,.ag-toc-toggle,#resetDay,#resetAll,#mp-reset,#questions details,.hero .primary,.actions .primary,.update-news-20261019 figure figcaption,.gear-upgrade-book li a,.kb-book-index a,.copy .tip,.guest-invite,.sova-guide-cover-v1 .page-heading-v424,.tv-strip,.side-note,.join58-panel summary,main>div:has(>a[href$="scanner-test.html"]),.sova-mobile-owl-label-v1){
 background:var(--wp-pane)!important;color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;border-color:var(--wp-line)!important;text-shadow:none!important
}
html[data-winter] body[data-bm-calc-journal] main>header,html[data-winter] body.sova-mail-reading main,html[data-winter] body>header:has(.crumb){
 background:var(--wp-paper)!important;color:var(--wp-ink)!important
}
html[data-winter] body[data-bm-calc-journal] .eyebrow{background:none!important;color:var(--wp-title)!important}
html[data-winter] body :is(#raw,.sova-guide-cover-v1 .page-heading-v424 *,.tv-strip span,.guest-invite *,.side-note a,.mobileDock *,.awardplate blockquote,.join58-panel blockquote,.join58-panel summary,.editor-letter blockquote,header:has(.crumb) :is(a,h1,span,p,.crumb),.sova-mobile-owl-label-v1),html[data-winter] body[data-sova-audit-merger] footer,html[data-winter] body[data-sova-audit-merger] footer a{
 color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important
}
html[data-winter] body .author-banner-v1171 .author-banner-label-v1171,
html[data-winter] body .mag-cover em,html[data-winter] body .mag-sleeve :is(div,span,small,b,strong){
 color:white!important;-webkit-text-fill-color:white!important;text-shadow:0 1px 5px #000!important
}
html[data-winter] body #sova-metrika-consent details,html[data-winter] body #sova-metrika-consent details :is(summary,p,a){background:var(--wp-pane)!important;color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important}
html[data-winter] body .guide-quick-steps li{white-space:normal!important;overflow-wrap:anywhere!important;min-inline-size:0!important;inline-size:auto!important}
html[data-winter] body main table caption{background:var(--wp-pane)!important;color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important}
html[data-winter] body .wp-bar{grid-column:1/-1!important;flex-shrink:0;min-width:0}
html[data-winter] body .new-event-heading h1{overflow-wrap:anywhere!important;white-space:normal!important}
html[data-winter] body :is(#appMain .author-banner-label-v1171,.mag-cover i){color:white!important;-webkit-text-fill-color:white!important;text-shadow:0 1px 5px #000!important}
html[data-winter] body .tv-hero .tv-strip :is(span,strong,b,em,i){color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}
html[data-winter] body #appMain figure.author-banner-v1171 figcaption.author-banner-label-v1171{
 background:#132141!important;color:#fff!important;-webkit-text-fill-color:#fff!important
}
html[data-winter] body .goalPanel .owl-talk,html[data-winter] body .owl-talk{display:block!important;background:var(--wp-pane)!important;color:var(--wp-ink)!important}
html[data-winter] body .owl-talk .owl-talk-bubble{width:auto!important;grid-column:1/-1!important;background:transparent!important;box-shadow:none!important}
html[data-winter] body .chat-scroll .sender{background:var(--wp-pane)!important;color:var(--wp-ink)!important;border-radius:10px;padding:4px 8px;max-width:100%;box-sizing:border-box}
html[data-winter] body .chat-scroll .sender span{color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important}
html[data-winter] body .chat-scroll .answer-row .message{background:color-mix(in srgb,var(--wp-ice) 14%,var(--wp-paper))!important}
html[data-winter] body .sova-search-quick a,html[data-winter] body .sova-search-hits a.is-picked,html[data-winter] body .sova-search-hits a:hover{
 background:color-mix(in srgb,var(--wp-accent) 20%,var(--wp-pane))!important;color:var(--wp-ink)!important;border-color:var(--wp-accent)!important
}
html[data-winter] body .sova-search-hits a.is-picked{outline:2px solid var(--wp-title)!important}
html[data-winter] body .sova-search-panel mark{background:var(--wp-gold)!important;color:#31203d!important;-webkit-text-fill-color:currentColor!important}
html[data-winter] body .guide-fold-body-v414 a,html[data-winter] body .mobile-guide a span{transition:none!important;color:var(--wp-ink)!important;-webkit-text-fill-color:var(--wp-ink)!important}
/* Home book: theme-aware leaves, binding and action cards. */
html[data-winter] body.is-home-route #appMain :is(.sova-book-appendix-items,.sova-cover-owl-dock-v2>#sovaSupportTrigger,.sova-cover-owl-dock-v2>#madamUguLauncherV720,.home-ogonek-feature-v1200 .ogonek-news-caption){
 background:linear-gradient(135deg,var(--wp-paper),var(--wp-pane))!important;
 border-color:var(--wp-line)!important;color:var(--wp-ink)!important;
 box-shadow:0 2px 8px var(--wp-shadow)!important
}
html[data-winter] body.is-home-route #appMain .sova-book-appendix-items::before,
html[data-winter] body.is-home-route #appMain .sova-book-appendix-items::after{
 color:var(--wp-ink)!important;border-color:var(--wp-line)!important;background:none!important;text-shadow:none!important
}
html[data-winter] body.is-home-route #appMain .sova-book-appendix::after{
 background:linear-gradient(90deg,transparent,var(--wp-line),transparent)!important;box-shadow:none!important
}
html[data-winter] body.is-home-route #appMain :is(.sova-mobile-owl-label-v1,.home-ogonek-feature-v1200 .ogonek-news-caption span,.home-ogonek-feature-v1200 .ogonek-news-caption strong,.home-ogonek-feature-v1200 .ogonek-news-caption small,.home-ogonek-feature-v1200 .ogonek-news-caption em){
 background:transparent!important;color:var(--wp-ink)!important;-webkit-text-fill-color:var(--wp-ink)!important;text-shadow:none!important
}
html[data-winter] body.is-home-route #appMain .home-ogonek-feature-v1200 .ogonek-news-caption :is(strong,.bm-ogonek-guest-name-v1){
 color:var(--wp-title)!important;-webkit-text-fill-color:var(--wp-title)!important
}
html[data-winter] body.is-home-route #appMain .home-svs-days-v1128 button[aria-pressed=true]{
 background:color-mix(in srgb,var(--wp-accent) 35%,var(--wp-paper))!important;border-color:var(--wp-accent)!important;color:var(--wp-ink)!important
}
html[data-winter] body.is-home-route :is(.nav-wrap,.nav-wrap nav){scrollbar-color:var(--wp-line) var(--wp-pane)!important}
html[data-winter] body.is-home-route :is(.nav-wrap,.nav-wrap nav)::-webkit-scrollbar-track{background:var(--wp-pane)!important}
html[data-winter] body.is-home-route :is(.nav-wrap,.nav-wrap nav)::-webkit-scrollbar-thumb{background:var(--wp-line)!important}
/* Light book audit: legacy surfaces and interactive states. */
html[data-winter=day] body.is-home-route{
 --book-lower-cover:linear-gradient(135deg,#d9cbe8,#f9f2f8,#d4e4f6)!important;
 --book-lower-left:linear-gradient(135deg,var(--wp-paper),var(--wp-pane))!important;
 --book-lower-right:linear-gradient(225deg,var(--wp-paper),var(--wp-pane))!important;
 --book-lower-edge:#a895bd!important;--book-lower-lines:var(--wp-line)!important
}
html[data-winter=day] body.is-home-route :is(#mobileMenuToggle,.sova-book-desktop-menu summary,.sova-book-desktop-links,.sova-book-desktop-links>a,.site-footer-v256,#appMain .modern-home-footer-v424,#appMain .home-more-visible-v1025,#appMain .home-portal-box-v1016,#appMain .pwa-install-v540,#appMain .home-more-title-v1025,#appMain #home-extra-content-v1 .modern-panel-v424,#appMain #home-extra-content-v1 .modern-topic-card-v424,#appMain #home-extra-content-v1 .modern-list-v424>a,#appMain .sova-home-ogonek-slot>.modern-panel-wide-v424){
 background:linear-gradient(135deg,var(--wp-paper),var(--wp-pane))!important;
 color:var(--wp-ink)!important;-webkit-text-fill-color:var(--wp-ink)!important;
 border-color:var(--wp-line)!important;box-shadow:0 3px 12px var(--wp-shadow)!important
}
html[data-winter=day] body.is-home-route :is(#mobileMenuToggle,.sova-book-desktop-menu summary)::after{
 color:var(--wp-ink)!important;-webkit-text-fill-color:var(--wp-ink)!important;background:none!important
}
html[data-winter=day] body.is-home-route #appMain .sova-book-toc a img{background:transparent!important}
html[data-winter=day] body.is-home-route #appMain :is(.sova-book-toc>a,.sova-book-desktop-links>a,.modern-topic-card-v424,.modern-list-v424>a):is(:hover,:focus-visible){
 background:color-mix(in srgb,var(--wp-accent) 25%,var(--wp-paper))!important;outline-color:var(--wp-title)!important
}
html[data-winter=day] body.is-home-route #appMain :is(.home-portal-block-title-v1016,#home-svs-title-v1128,.home-bear-title-icon-v1046,.home-more-title-v1025,.home-more-visible-v1025 h2,.bm-svs-spread-title,.bm-svs-calculator-leaf h3){
 color:var(--wp-title)!important;-webkit-text-fill-color:var(--wp-title)!important;text-shadow:none!important
}
html[data-winter=day] body.is-home-route #appMain #home-extra-content-v1 .modern-panel-v424::after{
 color:var(--wp-ink)!important;border-color:var(--wp-line)!important
}
html[data-winter=day] body.is-home-route #appMain .sova-book-appendix-items:nth-child(2){border-color:var(--wp-line)!important}
html[data-winter=day] body.is-home-route #appMain .sova-book-spread::after{
 background:linear-gradient(90deg,transparent,#a895bd55,transparent)!important;box-shadow:none!important
}
/* Winter gallery: shared material, section accents and restrained light. */
html[data-winter]{
 --wp-coral:#ff5275;--wp-lavender:#c5a3ff;--wp-amber:#ffb52e;
 --wp-rim:color-mix(in srgb,var(--wp-accent) 70%,white);
 --wp-glow-strength:40%;
}
html[data-winter=day]{
 --wp-coral:#e799ae;--wp-lavender:#d7c7ee;--wp-amber:#e6bb72;
 --wp-glow-strength:24%;
}
html[data-winter] body :is(.nav-wrap,.sova-book-toc,.sova-book-desktop-links,.mobile-bottom-v424) a[href*="events"]{--wp-accent:var(--wp-violet)}
html[data-winter] body :is(.nav-wrap,.sova-book-toc,.sova-book-desktop-links,.mobile-bottom-v424) a:is([href*="heroes"],[href*="hero-"]){--wp-accent:var(--wp-rose)}
html[data-winter] body a:is([href*="experts"],[href*="expert-"]){--wp-accent:var(--wp-gold)}
html[data-winter] body a[href*="gear"]{--wp-accent:var(--wp-amber)}
html[data-winter] body a[href*="pets"]{--wp-accent:var(--wp-coral)}
html[data-winter] body a:is([href*="knowledge"],[href*="faq"],[href*="other"]){--wp-accent:var(--wp-peach)}
html[data-winter] body a[href*="author"]{--wp-accent:var(--wp-lavender)}
html[data-winter] body a[href*="mail"]{--wp-accent:var(--wp-blue)}
html[data-winter] body :is(.sova-book-news,.sova-book-tools,.bm-home-whats-new,.bm-home-guide-links,.calc-hub-card,.section-frame,.pet-stage,.jero-section,.state58-card,.site-search-box-v426){
 border-color:var(--wp-accent)!important;
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wp-accent) 45%,transparent),inset 0 1px 0 var(--wp-highlight),0 0 9px color-mix(in srgb,var(--wp-accent) var(--wp-glow-strength),transparent),0 5px 16px var(--wp-shadow)!important
}
html[data-winter] body :is(.nav-wrap,.sova-book-toc,.sova-book-desktop-links,.mobile-bottom-v424) a:is(.active,[aria-current=page],:focus-visible){
 border-color:var(--wp-accent)!important;
 background:color-mix(in srgb,var(--wp-accent) 19%,var(--wp-pane))!important;
 box-shadow:inset 3px 0 var(--wp-accent),0 0 8px color-mix(in srgb,var(--wp-accent) 35%,transparent)!important
}
html[data-winter] body :is(.guide-section,.section-content,.calc-hub,.jero-section,.pet-detail-panel) tbody tr:nth-child(even)>:is(td,th){
 background:color-mix(in srgb,var(--wp-accent) 8%,var(--wp-paper))!important
}
html[data-winter] body :is(.guide-section,.section-content,.calc-hub,.jero-section,.pet-detail-panel) thead th{
 background:color-mix(in srgb,var(--wp-accent) 20%,var(--wp-pane))!important;color:var(--wp-ink)!important
}
html[data-winter] body :is(.calc-total-v378,.ec-result,.calc-hub-open,.selection-result,.bigTotal){
 border-color:var(--wp-accent)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wp-accent) 45%,transparent)!important
}
html[data-winter] body :is(.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf){
 background:linear-gradient(145deg,var(--wp-highlight),transparent 30%),linear-gradient(135deg,var(--wp-paper),var(--wp-pane))!important;
 border-color:var(--wp-line)!important
}
html[data-winter] body :is(.site-footer-v256,.modern-home-footer-v424){
 background:linear-gradient(135deg,var(--wp-paper),var(--wp-pane))!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important
}
@media(prefers-reduced-motion:no-preference){
 html[data-winter] body #sovaTheme button{transition:background-color .18s,border-color .18s}
}
@media(max-width:740px){
 html[data-winter] body :is(.sova-book-news,.sova-book-tools,.bm-home-whats-new,.calc-hub-card,.section-frame,.pet-stage,.jero-section,.state58-card){
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wp-accent) 35%,transparent),0 2px 6px var(--wp-shadow)!important
 }
}
/* Winter library material details; no animated backgrounds or extra assets. */
html[data-winter] body{
 --wp-edge:color-mix(in srgb,var(--wp-accent) 24%,var(--wp-paper));
 --wp-glass:color-mix(in srgb,var(--wp-pane) 94%,var(--wp-accent));
}
html[data-winter] body :is(.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.sova-book-appendix-items){
 box-shadow:inset 0 1px var(--wp-highlight),inset 0 0 0 1px var(--wp-line),0 2px var(--wp-edge),0 4px var(--wp-line),0 7px 14px var(--wp-shadow)!important
}
html[data-winter] body :is(.nav-wrap,.site-search-box-v426,.site-search-results-v426,.sova-search-panel,.calc-hub-card,.calc-total-v378){
 background:linear-gradient(145deg,var(--wp-highlight),transparent 24%),linear-gradient(135deg,var(--wp-paper),var(--wp-glass))!important;
 border-color:var(--wp-line)!important
}
html[data-winter] body :is(.guide-section,.section-content,.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf) hr{
 border:0!important;height:1px!important;background:linear-gradient(90deg,transparent,var(--wp-gold) 35%,var(--wp-ice) 65%,transparent)!important;margin-block:1.2em!important
}
html[data-winter] body :is(.guide-fold-toolbar-v414,.calc-hub,.home-svs-days-v1128,.view-mode-v622,.sova-search-switches,.btnrow,.toolbar,.tabs) button:not(:disabled){
 border-color:var(--wp-line)!important;color:var(--wp-ink)!important;
 box-shadow:inset 0 1px var(--wp-highlight),0 2px 4px var(--wp-shadow)!important
}
@media(hover:hover){
 html[data-winter] body :is(.guide-fold-toolbar-v414,.calc-hub,.home-svs-days-v1128,.view-mode-v622,.sova-search-switches,.btnrow,.toolbar,.tabs) button:not(:disabled):hover{
 background:color-mix(in srgb,var(--wp-accent) 20%,var(--wp-pane))!important;border-color:var(--wp-accent)!important
 }
}
html[data-winter] body :is(.guide-fold-toolbar-v414,.calc-hub,.home-svs-days-v1128,.view-mode-v622,.sova-search-switches,.btnrow,.toolbar,.tabs) button:is(.active,[aria-pressed=true],[aria-selected=true]){
 background:color-mix(in srgb,var(--wp-accent) 30%,var(--wp-pane))!important;border-color:var(--wp-accent)!important;color:var(--wp-ink)!important
}
html[data-winter] body :is(.guide-fold-toolbar-v414,.calc-hub,.home-svs-days-v1128,.view-mode-v622,.sova-search-switches,.btnrow,.toolbar,.tabs) button:disabled{
 opacity:.65!important;cursor:not-allowed!important;box-shadow:none!important
}
html[data-winter] body :is(.nav-wrap,.sova-search-panel,.site-search-results-v426,.section-content,.guide-section){scrollbar-color:var(--wp-line) var(--wp-paper)}
html[data-winter] body :is(.sova-search-hits a,.site-search-results-v426 a):focus-visible{outline:2px solid var(--wp-title)!important;outline-offset:-2px}
@media(max-width:740px){
 html[data-winter] body :is(.sova-book-leaf,.sova-heroes-leaf,.sova-events-leaf,.sova-book-appendix-items){box-shadow:inset 0 0 0 1px var(--wp-line),0 2px 5px var(--wp-shadow)!important}
}
/* Reading and dialog consistency. */
html[data-winter] body :is(.confirm-dialog,dialog,.v8-dialog-content,.sova-search-panel,.result-note,.subnote,.jero-note,.illustration-note,.footnote,.guide-callout){
 background:var(--wp-pane)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important
}
html[data-winter] body :is(.confirm-dialog,dialog,.v8-dialog-content,.result-note,.subnote,.jero-note,.illustration-note,.footnote,.guide-callout) :is(p,span,strong,label,h2,h3,small){
 color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important
}
html[data-winter] body :is(.guide-callout,.jero-note,.result-note,.illustration-note){border-inline-start:3px solid var(--wp-accent)!important}
html[data-winter] body :is(.selection-result,.miniResult,.opt-result,.resulthead){background:var(--wp-paper)!important;color:var(--wp-ink)!important;border-color:var(--wp-accent)!important}
html[data-winter] body dialog::backdrop{background:#100e2977}
html[data-winter] body :is(.section-content,.jero-section,.guide-section) :is(p,li,td,th){overflow-wrap:break-word}
html[data-winter] {--wp-rare-ink:#a9d8ff;--wp-epic-ink:#e0baff;--wp-rare-line:#67b8ff;--wp-epic-line:#c998ff}
html[data-winter=day]{--wp-rare-ink:#245b96;--wp-epic-ink:#75429a;--wp-rare-line:#84b6e8;--wp-epic-line:#c4a0e8}
html[data-winter] body .hero-gens-page .gen-acc.rare-line{--wp-accent:var(--wp-rare-line);border-color:var(--wp-rare-line)!important}
html[data-winter] body .hero-gens-page .gen-acc.epic-line{--wp-accent:var(--wp-epic-line);border-color:var(--wp-epic-line)!important}
html[data-winter] body .hero-gens-page .rare-line .hero-mini-caption strong{color:var(--wp-rare-ink)!important}
html[data-winter] body .hero-gens-page .epic-line .hero-mini-caption strong{color:var(--wp-epic-ink)!important}
html[data-winter] body .site-search-box-v426{padding-inline-end:12px!important}
html[data-winter] body .site-search-box-v426 .site-search-clear-v426{right:8px!important}
html[data-winter] body .wp-bar{display:flex!important;justify-content:flex-end;align-items:center;gap:6px;margin:6px 12px;font:600 14px/1.2 system-ui}
html[data-winter] body #sovaTheme{display:inline-flex!important;gap:3px;padding:3px!important;border:1px solid var(--wp-line)!important;border-radius:12px!important;background:var(--wp-paper)!important;box-shadow:0 2px 8px var(--wp-shadow)!important;flex:none}
html[data-winter] body #sovaTheme button{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:6px 12px!important;border:1px solid transparent!important;border-radius:8px!important;background:transparent!important;color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;font:700 14px/1.2 system-ui!important;cursor:pointer;white-space:nowrap}
html[data-winter] body #sovaTheme button[aria-pressed=true]{background:color-mix(in srgb,var(--wp-accent) 28%,var(--wp-pane))!important;border-color:var(--wp-accent)!important;box-shadow:inset 0 0 0 1px var(--wp-accent)!important}
html[data-winter] body #sovaTheme svg{width:20px!important;height:20px!important;stroke:currentColor!important;fill:none!important;pointer-events:none}
html[data-winter] body #sovaTheme button:focus-visible{outline:2px solid var(--wp-title)!important;outline-offset:2px}
html[data-winter] body .wp-search-host{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px}
html[data-winter] body .wp-search-host>.site-search-box-v426{flex:1 1 240px;min-width:0}
@media(max-width:600px){html[data-winter] body .wp-bar{margin:6px 8px}html[data-winter] body #sovaTheme button{padding:5px 10px!important}}

}
}`;
 // Preserve existing image-backed artwork before applying palette overrides.
 const artwork=[];
 const candidates=document.querySelectorAll('main *,#appMain *,#interviews *,body > .wrap *,body > .page *');
 for(const el of candidates){
  if(el.matches('img,svg,video,canvas,script,style')||el.closest('svg'))continue;
  const css=getComputedStyle(el);
  if(!/url\(/i.test(css.backgroundImage))continue;
  artwork.push([el,css.backgroundImage,css.backgroundPosition,css.backgroundSize,css.backgroundRepeat,css.backgroundColor]);
 }
 document.head.prepend(style);
 const auditStyle=document.createElement('style');auditStyle.id='sovaContrastAuditV20261226';
 auditStyle.textContent="/* СовКонтроль: проверенные сезонные улучшения читаемости, 26.12.2026. */\n@layer sovaContrastAudit;\n/* СовКонтроль, 26.12.2026: only seasonal themes; typography unchanged elsewhere. */\n@layer sovaContrastAudit{\n@media screen{\nhtml:root[data-winter=\"day\"] body footer.site-footer-v256.site-footer-v256 .site-footer-copy,\nhtml:root[data-winter=\"day\"] body footer.site-footer-v256.site-footer-v256 .site-footer-copy :is(strong,b,span,small,a),\nhtml:root[data-winter=\"day\"] body :is(.modern-home-footer-v424,.sova-book-footer) :is(.site-footer-copy,.site-footer-copy strong,.site-footer-copy span,.site-footer-copy small){\n color:#30243f!important;-webkit-text-fill-color:#30243f!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"night\"] body footer.site-footer-v256.site-footer-v256 .site-footer-copy,\nhtml:root[data-winter=\"night\"] body footer.site-footer-v256.site-footer-v256 .site-footer-copy :is(strong,b,span,small,a),\nhtml:root[data-winter=\"night\"] body :is(.modern-home-footer-v424,.sova-book-footer) :is(.site-footer-copy,.site-footer-copy strong,.site-footer-copy span,.site-footer-copy small){\n color:#e7f0ff!important;-webkit-text-fill-color:#e7f0ff!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"day\"] body :is(button#toTop.to-top,button#backToTop.back-to-top,button.site-footer-top,a.sova-book-footer-top){\n color:#304464!important;-webkit-text-fill-color:#304464!important;background:#f2effa!important;background-image:none!important;border:1px solid #aeb8d0!important;box-shadow:none!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"night\"] body :is(button#toTop.to-top,button#backToTop.back-to-top,button.site-footer-top,a.sova-book-footer-top){\n color:#e6f1ff!important;-webkit-text-fill-color:#e6f1ff!important;background:#1a3055!important;background-image:none!important;border:1px solid #7290ba!important;box-shadow:none!important;text-shadow:none!important;\n}\nhtml:root[data-winter] body :is(button#toTop.to-top,button#backToTop.back-to-top) svg{\n color:inherit!important;stroke:currentColor!important;fill:none!important;\n}\n@media (max-width:740px){\n/* Inline end-of-guide button instead of an overlay on the reading column. */\nhtml:root[data-winter] body button#toTop.to-top,\nhtml:root[data-winter] body button#backToTop.back-to-top{\n position:relative!important;inset:auto!important;margin:14px auto 20px!important;\n top:auto!important;bottom:auto!important;left:auto!important;right:auto!important;\n width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;\n transform:none!important;display:grid!important;place-items:center!important;visibility:visible!important;\n opacity:1!important;pointer-events:auto!important;z-index:auto!important;\n}\nhtml:root[data-winter] body:has(footer.site-footer-v256 button.site-footer-top) button#backToTop.back-to-top,\nhtml:root[data-winter] body:has(a.sova-book-footer-top) button#backToTop.back-to-top{\n display:none!important;\n}\n}\n}\n}\n@layer sovaContrastAudit{\n@media (max-width:740px){\nhtml:root[data-winter] body.is-home-route button#backToTop.back-to-top{display:grid!important}\n}\n}\n@layer sovaContrastAudit{\n/* Links retain their own legible foreground and surface as the theme changes. */\nhtml:root[data-winter=\"day\"] body[data-static-route=\"mails\"].is-mails-route #appMain a.mp-more{\n background:#f7edf4!important;background-image:none!important;color:#374565!important;-webkit-text-fill-color:#374565!important;border-color:#acb5d0!important;transition-property:transform,box-shadow!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"mails\"].is-mails-route #appMain a.mp-more{\n background:#203758!important;background-image:none!important;color:#e8f3ff!important;-webkit-text-fill-color:#e8f3ff!important;border-color:#7394bb!important;transition-property:transform,box-shadow!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"heroes\"].is-heroes-route #appMain .jero-page :is(a.jero-back,.jero-nav a,.jero-sources a){\n color:#e7f2ff!important;-webkit-text-fill-color:#e7f2ff!important;text-shadow:none!important;transition-property:transform,box-shadow!important;\n}\nhtml:root[data-winter] body[data-static-route=\"news-update-2026-10-19\"] #appMain .update-news-20261019 .update-source-links a{\n transition-property:transform,box-shadow!important;\n}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"news-update-2026-10-19\"] #appMain .update-news-20261019 .update-source-links a{\n background:#203758!important;background-image:none!important;border-color:#7292b9!important;color:#e5f1ff!important;-webkit-text-fill-color:#e5f1ff!important;text-shadow:none!important;\n}\nhtml:root[data-winter] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain .next-guide-v452 :is(.next-guide-link-v452,.next-guide-link-v452 b,.next-guide-link-v452 small){\n transition-property:transform,box-shadow!important;\n}\nhtml:root[data-winter=\"night\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain .next-guide-v452 .next-guide-link-v452{\n background:#1b3555!important;background-image:none!important;border-color:#6b8eb2!important;color:#eef6ff!important;-webkit-text-fill-color:#eef6ff!important;\n}\n}\n@layer sovaContrastAudit{\nhtml:root[data-winter=\"day\"] body[data-static-route=\"news-update-2026-10-19\"] #appMain .section-back-link a{\n color:#315d94!important;-webkit-text-fill-color:#315d94!important;background:#f7f3ff!important;background-image:none!important;text-shadow:none!important;transition:none!important;\n}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"news-update-2026-10-19\"] #appMain .section-back-link a{\n color:#d5eaff!important;-webkit-text-fill-color:#d5eaff!important;background:#203758!important;background-image:none!important;text-shadow:none!important;transition:none!important;\n}\n}\n\n/* Event guide readability corrections. Seasonal palette only. */\n@layer sovaContrastAudit {\nhtml[data-winter=\"day\"] body.bear-three-layout-v1 main.page .bear-live-cover > .sova-guide-cover-heading-v1 > :is(p,span) {\n color:#382b46 !important; -webkit-text-fill-color:#382b46 !important; text-shadow:none !important;\n}\nhtml[data-winter=\"day\"] body.castle-chronicle.bear-three-layout-v1 main.page #bear-three-grid .castle-map :is(.castle-map-tower,.castle-map-center) :is(strong,b,small) {\n color:#fff !important; -webkit-text-fill-color:#fff !important; text-shadow:0 1px 2px #172033 !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-queue > span {\n background:#e2e8f4 !important; color:#273349 !important; -webkit-text-fill-color:#273349 !important; border-color:#879bb7 !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-queue > .cc-fight {\n background:#f6e5c4 !important; color:#654418 !important; -webkit-text-fill-color:#654418 !important; border-color:#b08a4d !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-queue > .cc-win {\n background:#d6efdf !important; color:#24583e !important; -webkit-text-fill-color:#24583e !important; border-color:#6fa585 !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-queue > i {\n color:#495a75 !important; -webkit-text-fill-color:#495a75 !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-map-key > div { background:#e5e9f4 !important; }\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-map-key > .cc-key-storm { background:#f6e7c9 !important; }\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-map-key > .cc-key-fire { background:#f6ded8 !important; }\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-map-key > .cc-key-ice { background:#dcebf8 !important; }\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-map-key > .cc-key-center { background:#d9efe9 !important; }\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid .cc-map-key > div :is(b,span) {\n color:#30243f !important; -webkit-text-fill-color:#30243f !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid #cc-russian-map :is(details>summary,.cc-rus-source) {\n color:#382b46 !important; -webkit-text-fill-color:#382b46 !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid #cc-russian-map .cc-rus-source a {\n color:#224e82 !important; -webkit-text-fill-color:#224e82 !important; text-decoration:underline !important;\n}\nhtml[data-winter=\"day\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid #cc-russian-map .cc-rus-source {\n background:#f8eff3 !important; background-image:none !important;\n}\n/* Only the scroll surface; never tint the map image, SVG or its interactive labels. */\nhtml[data-winter=\"night\"] body.canyon-chronicle.bear-three-layout-v1 main.page #bear-three-grid #cc-russian-map .cc-rus-scroll {\n background:#243950 !important; background-image:none !important; scrollbar-color:#86a7cb #1b2c46;\n}\n/* Percentages on pale segments, and numbered markers on pale colored badges. */\nhtml[data-winter=\"night\"] body.bear-three-layout-v1 main.page #bear-three-grid :is(.sg-bar>span,.ff-cycle>div>span,.tr-choice>div>span,.snow-progress>div>b,.state-revive-bar>span) {\n color:#18263b !important; -webkit-text-fill-color:#18263b !important; text-shadow:none !important;\n}\nhtml[data-winter=\"night\"] body.snowplow-chronicle.bear-three-layout-v1 main.page #bear-three-grid .snow-progress>span {\n color:#fff !important; -webkit-text-fill-color:#fff !important; background:#34465d !important; height:100%; display:grid; place-items:center;\n}\nhtml[data-winter] body.iwl-guide.bear-three-layout-v1 main.page #bear-three-grid .iwl-bar>span {\n color:#fff !important; -webkit-text-fill-color:#fff !important; text-shadow:0 1px 2px #17202f !important;\n}\nhtml[data-winter=\"day\"] body.winter-siege-chronicle.bear-three-layout-v1 main.page #bear-three-grid .siege-trio>span {\n background:#dce8f4 !important; color:#2b3d58 !important; -webkit-text-fill-color:#2b3d58 !important;\n}\nhtml[data-winter=\"day\"] body.winter-siege-chronicle.bear-three-layout-v1 main.page #bear-three-grid .siege-board .siege-node :is(b,small) {\n color:#fff !important; -webkit-text-fill-color:#fff !important; text-shadow:0 1px 2px #172033 !important;\n}\nhtml[data-winter=\"day\"] body.winter-siege-chronicle.bear-three-layout-v1 main.page #bear-three-grid .siege-board .siege-path>span {\n color:#243c65 !important; -webkit-text-fill-color:#243c65 !important;\n}\n}\n\n\n@layer sovaContrastAudit {\nhtml:root[data-winter=\"night\"] body[data-static-route=\"calculators\"].is-calculators-route #appMain #calculatorsHub .calc-hub-card .calc-hub-open{color:#f2f7ff!important;-webkit-text-fill-color:#f2f7ff!important;text-shadow:none!important}\nhtml:root[data-winter=\"day\"] body#bearCalcPage #bearJournal details.owned-box,html:root[data-winter=\"day\"] body#bearCalcPage details#bearCompare{background:#f6f2fa!important;color:#30243f!important;border-color:#c3b1d5!important;box-shadow:none!important}\nhtml:root[data-winter=\"day\"] body#bearCalcPage #bearJournal details.owned-box>summary,html:root[data-winter=\"day\"] body#bearCalcPage details#bearCompare>summary{color:#30243f!important;-webkit-text-fill-color:#30243f!important;background:#e8e0f1!important;border-color:#c3b1d5!important;text-shadow:none!important}\nhtml:root[data-winter=\"day\"] body#bearCalcPage :is(#bearJournal,#bearCompare) .field{background:transparent!important}\nhtml:root[data-winter=\"day\"] body#bearCalcPage :is(#bearJournal,#bearCompare) .field>label{color:#344769!important;-webkit-text-fill-color:#344769!important;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body#bearCalcPage #bearCompare .bear-compare-max{color:#173d29!important;-webkit-text-fill-color:#173d29!important;background:#d9f3df!important;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body#bearCalcPage :is(#heroes,#ownedPanel) label:is([for=\"gen\"],[for=\"joinOrder\"]){color:#e1caff!important;-webkit-text-fill-color:#e1caff!important;text-shadow:none!important}\nhtml:root[data-winter=\"day\"] body[data-static-route=\"essence-mithril-calculator\"] #appMain #ecApp a[href]:not([class]){color:#245a82!important;-webkit-text-fill-color:#245a82!important;text-decoration:underline!important;text-underline-offset:2px;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"essence-mithril-calculator\"] #appMain #ecApp a[href]:not([class]){color:#bcdfff!important;-webkit-text-fill-color:#bcdfff!important;text-decoration:underline!important;text-underline-offset:2px;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"essence-mithril-calculator\"] #appMain #ecApp#ecApp details.bm-ec-stock-v1{background:#182d4a!important;color:#eef6ff!important;border-color:#7494b4!important;box-shadow:none!important}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"essence-mithril-calculator\"] #appMain #ecApp#ecApp details.bm-ec-stock-v1>summary{background:#203b57!important;color:#edf6ff!important;-webkit-text-fill-color:#edf6ff!important;border-color:#7494b4!important}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"essence-mithril-calculator\"] #appMain #ecApp#ecApp details.bm-ec-stock-v1>section{background:#182d4a!important;border-color:#7494b4!important;color:#eef6ff!important}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"essence-mithril-calculator\"] #appMain #ecApp .ec-item-title{color:#e1caff!important;-webkit-text-fill-color:#e1caff!important}\n}\n\n/* Knowledge base, measured winter contrast fixes. Existing content, layout and actions remain unchanged. */\n@layer sovaContrastAudit {\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain#appMain#appMain .route-page.active .next-guide-v452 {background:#f7f3fa!important;color:#30243f!important;border-color:#b8b2ca!important}\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain#appMain#appMain .route-page.active .next-guide-v452 .next-guide-link-v452 {background:#fffafc!important;color:#30243f!important;-webkit-text-fill-color:#30243f!important;border-color:#c3b9d1!important;text-shadow:none!important}\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain#appMain#appMain .route-page.active .next-guide-v452 :is(.next-guide-label-v452,.next-guide-link-v452 b,.next-guide-link-v452 small,.next-guide-link-v452 i) {color:#30243f!important;-webkit-text-fill-color:#30243f!important;text-shadow:none!important;opacity:1!important}\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain#appMain#appMain .route-page.active .next-guide-v452 .next-guide-link-v452:is(:hover,:focus-visible) {background:#e8dfef!important;border-color:#83719a!important}\nhtml:root[data-winter=\"night\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain#appMain#appMain .route-page.active .next-guide-v452 :is(.next-guide-label-v452,.next-guide-link-v452 b,.next-guide-link-v452 small,.next-guide-link-v452 i) {color:#eef4ff!important;-webkit-text-fill-color:#eef4ff!important;text-shadow:none!important;opacity:1!important}\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings-before-fire\"],[data-static-route=\"buildings-after-fire\"]) #appMain#appMain#appMain .route-page.active button.copy-alliance-btn {background:#f0e9fa!important;border-color:#a999bc!important;color:#38294b!important;-webkit-text-fill-color:#38294b!important;text-shadow:none!important;opacity:1!important}\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings-before-fire\"],[data-static-route=\"buildings-after-fire\"]) #appMain#appMain#appMain .route-page.active button.copy-alliance-btn:is(:hover,:active) {background:#e2d5ee!important}\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings-before-fire\"],[data-static-route=\"buildings-after-fire\"]) #appMain#appMain#appMain .route-page.active button.copy-alliance-btn.copied {background:#e5f4e9!important;color:#205838!important;-webkit-text-fill-color:#205838!important;border-color:#89b79a!important}\nhtml:root[data-winter] body:is([data-static-route=\"buildings-before-fire\"],[data-static-route=\"buildings-after-fire\"]) #appMain#appMain#appMain .route-page.active button.copy-alliance-btn:focus-visible {outline:2px solid currentColor!important;outline-offset:3px!important}\nhtml:root[data-winter] body:is(.kb-growth-layout-v1,[data-static-route=\"exploration\"],[data-static-route=\"faq\"],[data-static-route=\"state-transfer\"]) #appMain#appMain#appMain :is(.sova-heroes-running,.pair-heading .eyebrow,.guide-fold-body-v414 > .eyebrow,.related-guides-head-v625 > span,.breadcrumbs-v409 a,.breadcrumbs-v409 > span,.sova-library-jumps a) {font-size:12px!important;line-height:1.4!important}\nhtml:root[data-winter] body:is(.kb-growth-layout-v1,[data-static-route=\"exploration\"],[data-static-route=\"faq\"],[data-static-route=\"state-transfer\"]) #appMain#appMain#appMain .route-page.active button.copy-block-v409 {font-size:13px!important;line-height:1.35!important}\n}\n/* The old interior link background is declared important in an earlier cascade layer; match it narrowly. */\n@layer sovaContrastAudit {\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain#appMain#appMain .route-page.active .next-guide-v452 .next-guide-link-v452 {background:#fffafc!important;border-color:#c3b9d1!important}\nhtml:root[data-winter=\"day\"] body:is([data-static-route=\"buildings\"],[data-static-route=\"troops\"],[data-static-route=\"research\"],[data-static-route=\"resources\"],[data-static-route=\"island\"]) #appMain#appMain#appMain .route-page.active .next-guide-v452 .next-guide-link-v452:is(:hover,:focus-visible) {background:#e8dfef!important;border-color:#83719a!important}\n}\n\n@layer sovaContrastAudit {\nhtml:root[data-winter=\"day\"] body.is-cheats-route[data-static-route=\"cheats\"] main#appMain#appMain#appMain .cheats-grid-v582 .cheat-qa-v641 .cheat-answer-v641 a[href]{color:#315d94!important;-webkit-text-fill-color:#315d94!important;text-shadow:none!important;text-decoration-color:currentColor!important}\nhtml:root[data-winter=\"night\"] body.is-cheats-route[data-static-route=\"cheats\"] main#appMain#appMain#appMain .cheats-grid-v582 .cheat-qa-v641 .cheat-answer-v641 a[href]{color:#c8e5ff!important;-webkit-text-fill-color:#c8e5ff!important;text-shadow:none!important;text-decoration-color:currentColor!important}\nhtml:root[data-winter=\"day\"] body.state-obsidian-v1[data-static-route=\"state58\"] main#appMain#appMain#appMain #victories.guide-section .state58-history-grid > a.state58-history-card{--reference-panel:#eef9f8!important;--reference-ink:#255c59!important;--reference-edge:#8acabe!important}\nhtml:root[data-winter=\"night\"] body.state-obsidian-v1[data-static-route=\"state58\"] main#appMain#appMain#appMain #victories.guide-section .state58-history-grid > a.state58-history-card{--reference-panel:#163a3c!important;--reference-ink:#d5f4ed!important;--reference-edge:#66a8a4!important}\nhtml:root[data-winter=\"day\"] body.state-obsidian-v1[data-static-route=\"state58\"] main#appMain#appMain#appMain #alliances.guide-section :is(.state58-history-grid,.state58-links) > a[href]{--reference-panel:#f7f2ff!important;--reference-ink:#66427e!important;--reference-edge:#c1a8da!important}\nhtml:root[data-winter=\"night\"] body.state-obsidian-v1[data-static-route=\"state58\"] main#appMain#appMain#appMain #alliances.guide-section :is(.state58-history-grid,.state58-links) > a[href]{--reference-panel:#302340!important;--reference-ink:#e7d8ff!important;--reference-edge:#ae89cf!important}\nhtml:root[data-winter] body.state-obsidian-v1[data-static-route=\"state58\"] main#appMain#appMain#appMain :is(#victories,#alliances).guide-section :is(.state58-history-grid,.state58-links) > a[href]{background:var(--reference-panel)!important;border-color:var(--reference-edge)!important;color:var(--reference-ink)!important;-webkit-text-fill-color:var(--reference-ink)!important;text-shadow:none!important}\nhtml:root[data-winter] body.state-obsidian-v1[data-static-route=\"state58\"] main#appMain#appMain#appMain :is(#victories,#alliances).guide-section :is(.state58-history-grid,.state58-links) > a[href] > :is(strong,span,em,small){color:var(--reference-ink)!important;-webkit-text-fill-color:var(--reference-ink)!important;text-shadow:none!important}\n}\n@layer sovaContrastAudit {\nhtml:root[data-winter=\"night\"] body.is-other-route[data-static-route=\"other\"] main#appMain#appMain#appMain .route-page[data-route=\"other\"] #kb-event-guides .kb-event-group-v1272[open] > summary{background:var(--k-head,#26364f)!important;color:#f3f8ff!important;-webkit-text-fill-color:#f3f8ff!important}\nhtml:root[data-winter=\"night\"] body.is-other-route[data-static-route=\"other\"] main#appMain#appMain#appMain .route-page[data-route=\"other\"] #kb-event-guides .kb-event-group-v1272[open] > summary > span{color:#f3f8ff!important;-webkit-text-fill-color:#f3f8ff!important;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body.is-other-route[data-static-route=\"other\"] main#appMain#appMain#appMain .route-page[data-route=\"other\"] #kb-event-guides .kb-event-group-v1272[open] > summary > small{color:var(--k-text,#d6e5ff)!important;-webkit-text-fill-color:var(--k-text,#d6e5ff)!important;text-shadow:none!important}\n}\n@layer sovaContrastAudit{\nhtml:root[data-winter] body.state-obsidian-v1[data-static-route=\"state58\"] main#appMain#appMain#appMain :is(#victories,#alliances).guide-section :is(.state58-history-grid,.state58-links) > a[href]{\n transition-property:transform,box-shadow!important;\n}\n}\n\n/* Editorial and public creative pages: seasonal readability only. */\n@layer sovaContrastAudit {\nhtml:root[data-winter=\"day\"] body #interviews .interview-card .interview-link :is(.edition,.open) {\nbackground:#f6e8d1!important;background-image:none!important;color:#4b3028!important;-webkit-text-fill-color:#4b3028!important;border-color:#c49b71!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"day\"] body #interviews .interview-card .interview-link .open :is(span,b,strong){color:inherit!important;-webkit-text-fill-color:currentColor!important}\nhtml:root[data-winter=\"day\"] body.creative-emerald-v2.news-top-creative #appMain .creative-v349-article :is(.creative-v349-head,.creative-song-head-v396) :is(.creative-v349-kind,.creative-v349-author,.creative-song-kicker-v396,.creative-song-author-v396,h2,a) {color:#f8edcb!important;-webkit-text-fill-color:#f8edcb!important;text-shadow:0 1px 2px #142d24!important}\nhtml:root[data-winter=\"day\"] body.creative-emerald-v2.news-top-creative #appMain .creative-v349-article :is(.creative-v349-head,.creative-song-head-v396) :is(.creative-v349-author,.creative-song-author-v396){color:#d5ecde!important;-webkit-text-fill-color:#d5ecde!important}\nhtml:root[data-winter=\"day\"] body.creative-emerald-v2.news-top-creative #appMain .creative-v349-article .creative-song-head-v396 a[href]{color:#264b37!important;-webkit-text-fill-color:#264b37!important;background:#e2f0e2!important;background-image:none!important;border-color:#a1bbab!important;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"creative-corner\"].sova-creative-pearl-v1 #appMain .next-guide-v452 .next-guide-link-v452{background:#1b3555!important;background-image:none!important;border-color:#587a9f!important;color:#eef6ff!important}\nhtml:root[data-winter=\"night\"] body[data-static-route=\"creative-corner\"].sova-creative-pearl-v1 #appMain .next-guide-link-v452 :is(b,small){color:#eef6ff!important;-webkit-text-fill-color:#eef6ff!important;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body.news-top-whitefox[data-static-route=\"news-elena\"] #appMain .anon-comments-form-v557 .anon-emoji-picker-v565{background:#1b304a!important;background-image:none!important;border-color:#537498!important;color:#e8f3ff!important}\nhtml:root[data-winter=\"night\"] body.news-top-whitefox[data-static-route=\"news-elena\"] #appMain .anon-comments-form-v557 .anon-emoji-picker-v565 :is(.anon-emoji-tab-v565,.anon-emoji-btn-v565){background:#263e5c!important;background-image:none!important;border-color:#577595!important;color:#ebf4ff!important;-webkit-text-fill-color:#ebf4ff!important}\nhtml:root[data-winter=\"night\"] body.news-top-whitefox[data-static-route=\"news-elena\"] #appMain .anon-comments-form-v557 .anon-emoji-picker-v565 :is(.anon-emoji-tab-v565.is-active,.anon-emoji-tab-v565:hover,.anon-emoji-btn-v565:hover,.anon-emoji-btn-v565:focus-visible){background:#385b87!important;background-image:none!important;border-color:#8ebcde!important;color:#fff!important;-webkit-text-fill-color:#fff!important}\nhtml:root[data-winter=\"day\"] body.is-news-route.news-subpage[data-static-route=\"news-update-2026-10-19\"] main#appMain .update-news-20261019 .update-source-links a{background:#e8f1fb!important;background-image:none!important;border-color:#abc1dc!important;color:#214b72!important;-webkit-text-fill-color:#214b72!important;text-shadow:none!important}\nhtml:root[data-winter=\"day\"] body.is-news-route.news-subpage[data-static-route=\"news-update-2026-10-19\"] main#appMain :is(.news-like-button,.news-like-btn,.news-like-v398,.update-like,.update-like-v760.article-update-like-v760){background:#f5e8ed!important;background-image:none!important;border-color:#d8b8c5!important;color:#633b55!important;-webkit-text-fill-color:#633b55!important}\nhtml:root[data-winter=\"day\"] body.is-news-route.news-subpage[data-static-route=\"news-update-2026-10-19\"] main#appMain :is(.news-like-button,.news-like-btn,.news-like-v398,.update-like,.update-like-v760.article-update-like-v760) span{color:#633b55!important;-webkit-text-fill-color:#633b55!important;background:transparent!important;background-image:none!important;text-shadow:none!important}\nhtml:root[data-winter=\"night\"] body:has(#heroVisual.hero-visual) :is(article.work,#heroVisual.hero-visual){background-color:#202e40!important;border-color:#617084!important}\nhtml:root[data-winter=\"night\"] body:has(#heroVisual.hero-visual) article.work .work-info,\nhtml:root[data-winter=\"night\"] body:has(#heroVisual.hero-visual) article.work .work-info :is(h3,small,.num){background-color:transparent!important;color:#e9f1fb!important;-webkit-text-fill-color:#e9f1fb!important}\nhtml:root[data-winter=\"night\"] body:has(#heroVisual.hero-visual) #heroVisual .hero-note{background:#20334c!important;color:#f4f7ff!important;-webkit-text-fill-color:#f4f7ff!important}\n@media(max-width:600px){\nhtml:root[data-winter] body.news-top-whitefox[data-static-route=\"news-elena\"] #appMain .anon-comments-form-v557 .anon-emoji-picker-v565 .anon-emoji-tab-v565{font-size:12px!important;line-height:1.35!important;min-height:34px!important;padding:6px 9px!important}\nhtml:root[data-winter] body:has(#player.player #playerstate) #player :is(.playerline,.player-state,.playerline>span,.eyebrow,#elapsed,#total){font-size:12px!important;line-height:1.35!important;letter-spacing:.035em!important;overflow-wrap:anywhere!important}\nhtml:root[data-winter] body:has(#player.player #playerstate) #player .playerline{align-items:flex-start!important;flex-wrap:wrap!important}\n}\n}\n@layer sovaContrastAudit{\nhtml:root[data-winter] body[data-static-route=\"creative-corner\"].sova-creative-pearl-v1 #appMain .next-guide-link-v452{transition-property:transform,box-shadow!important}\nhtml:root[data-winter=\"day\"] body[data-static-route=\"creative-corner\"].sova-creative-pearl-v1 #appMain .next-guide-link-v452{background:#f7f2ff!important;background-image:none!important;border-color:#c1b2d8!important;color:#30243f!important}\nhtml:root[data-winter=\"day\"] body[data-static-route=\"creative-corner\"].sova-creative-pearl-v1 #appMain .next-guide-link-v452 :is(b,small){color:#30243f!important;-webkit-text-fill-color:#30243f!important;text-shadow:none!important}\n}\n\n/* Seasonal repair: portrait and disclosure surfaces + mobile reading labels only. */\n@layer sovaContrastAudit {\n  html:root[data-winter=\"night\"] body.sova-hero-profile-obsidian-v1.is-heroes-route[data-static-route=\"heroes\"] main#appMain#appMain#appMain .epic-page.polar-archive .epic-portrait-wrap {\n    background:#152741!important;background-image:linear-gradient(145deg,#172e4a,#10223c)!important;transition:none!important;\n    border-color:#6e9dc0!important;\n    box-shadow:inset 0 0 0 1px #89b3de30,0 6px 20px #00000040!important;\n  }\n  html:root[data-winter=\"night\"] body.is-heroes-route main#appMain#appMain#appMain .epic-page.polar-archive .epic-portrait-wrap::after {box-shadow:inset 0 0 8px #8cb4d445!important;border-color:#7899bf80!important;}\n  html[data-winter=\"night\"] body[data-static-route=\"experts\"] main#appMain#appMain .justus-profile details.justus-progression {\n    background:linear-gradient(145deg,#172c45,#14213b)!important;\n    border-color:#7899bf80!important;\n    box-shadow:none!important;\n  }\n  html:root[data-winter=\"day\"] body.sova-hero-profile-obsidian-v1.is-heroes-route[data-static-route=\"heroes\"] main#appMain#appMain#appMain .epic-page.polar-archive .polar-rally-clearance a {\n    background:#edf5ff!important;color:#20548b!important;-webkit-text-fill-color:#20548b!important;text-decoration:underline!important;transition:none!important;\n  }\n  html:root[data-winter=\"day\"] body.sova-hero-directory-obsidian-v1.gen-gear-approved-v79.is-heroes-route[data-static-route=\"heroes\"] main#appMain#appMain#appMain .hero-gens-page .gen-note {\n    background:#f8f2f9!important;color:#30243f!important;border-color:#b8a5d6!important;\n  }\n  @media(max-width:600px) {\n    html[data-winter] body[data-static-route=\"heroes\"] main#appMain#appMain :is(.polar-section-code,.secret-code,.elite-section-code,.polar-kicker,.polar-brand small,.polar-file-id,.secret-masthead>span,.elite-masthead>span,.gen-note,.hero-mini-caption>strong,.hero-generations-kicker,.sova-stage-action span,.jero-crumbs span,.epic-crumbs,.sova-heroes-running),\n    html[data-winter] body[data-static-route=\"experts\"] main#appMain#appMain :is(.expert-row>span,.expert-row>b,.experts-note,[class$=\"-badge\"],.research-card span,.priority-card span,.priority-card strong,.sova-heroes-running),\n    html[data-winter] body[data-static-route=\"pets\"] main#appMain#appMain :is(.pet-stage-title>small,.pet-stage-title>em,.pet-section-heading span,.pet-card-effect>span,.pet-card-body small,.pet-card-head small,.pet-stage .sova-stage-action span,.sova-heroes-running,.catalog-term,.pets-redesign small) {\n      font-size:max(12px, .75rem)!important;\n      white-space:normal!important;\n      overflow-wrap:anywhere!important;\n      line-height:1.35!important;\n    }\n    html[data-winter] body[data-static-route=\"experts\"] main#appMain#appMain .expert-row>span,\n    html[data-winter] body[data-static-route=\"pets\"] main#appMain#appMain :is(.pet-card-body small,.pet-card-head small,.pet-stage-title>em) {font-size:13px!important;}\n  }\n}\n/* Rare dossier panels have a legacy dark decorative texture. In the day\n   palette the texture is unpinned by the theme script; use matching light paper. */\n@layer sovaContrastAudit{\nhtml:root[data-winter=\"day\"] body.sova-hero-profile-obsidian-v1.is-heroes-route[data-static-route=\"heroes\"] #appMain .epic-page.polar-archive :is(.polar-masthead,.epic-hero,.epic-section){\n background:#f7f3fa!important;background-image:none!important;border-color:#aabed2!important;color:#30243f!important;-webkit-text-fill-color:#30243f!important;transition-property:transform,box-shadow!important;\n}\nhtml:root[data-winter=\"day\"] body.sova-hero-profile-obsidian-v1.is-heroes-route[data-static-route=\"heroes\"] #appMain .epic-page.polar-archive :is(.polar-kicker,.polar-section-code,.epic-subtitle,.epic-lead,.epic-section-lead,.polar-brand strong,.polar-brand small,.polar-file-id){\n color:#344769!important;-webkit-text-fill-color:#344769!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"day\"] body.sova-hero-profile-obsidian-v1.is-heroes-route[data-static-route=\"heroes\"] #appMain .epic-page.polar-archive :is(.epic-hero h1,.epic-section h2){\n color:#713951!important;-webkit-text-fill-color:#713951!important;text-shadow:none!important;\n}\nhtml:root[data-winter=\"day\"] body.sova-hero-profile-obsidian-v1.is-heroes-route[data-static-route=\"heroes\"] #appMain .epic-page.polar-archive .polar-owl-emblem{\n color:#344769!important;stroke:currentColor!important;\n}\n}\n";
 document.head.prepend(auditStyle);
 /* Crystal gallery • dedicated material and accent layer. No image, content or layout modifications. */
 const crystalStyle=document.createElement('style');crystalStyle.id='sovaCrystalPaletteV1';
 crystalStyle.textContent=`
@layer sovaCrystalPaletteV1{
@media screen{
html[data-winter]{
 --wp-halo:31%;--wp-border-mix:62%;--wp-rim-mix:70%;
 --wp-light-core:#e8faff;--wp-warm-reflection:#ffd68b;
}
html[data-winter="day"]{
 --wp-halo:22%;--wp-border-mix:64%;--wp-rim-mix:67%;
 --wp-light-core:#fffdf6;--wp-warm-reflection:#e6bb72;
}
/* Section identity: use the same hue in both themes and on the menu. */
html[data-winter] body[data-static-route="events"]{--wp-accent:var(--wp-amber)!important}
html[data-winter] body[data-static-route="heroes"]{--wp-accent:var(--wp-violet)!important}
html[data-winter] body[data-static-route="gear"]{--wp-accent:var(--wp-ice)!important}
html[data-winter] body[data-static-route="experts"]{--wp-accent:var(--wp-mint)!important}
html[data-winter] body[data-static-route="pets"]{--wp-accent:var(--wp-rose)!important}
html[data-winter] body:is([data-static-route="calculators"],[data-bm-calc-journal]){--wp-accent:var(--wp-blue)!important}
html[data-winter] body[data-static-route="creative-corner"]{--wp-accent:var(--wp-orchid)!important}
html[data-winter] body[data-static-route="state58"]{--wp-accent:var(--wp-coral)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links,.sova-book-tool-list,.sova-book-news-list,.sova-book-appendix-items) a[href*="events"]{--wp-accent:var(--wp-amber)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links,.sova-book-tool-list) a:is([href*="heroes"],[href*="hero-"]){--wp-accent:var(--wp-violet)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links,.sova-book-tool-list) a[href*="gear"]{--wp-accent:var(--wp-ice)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links,.sova-book-tool-list) a[href*="expert"]{--wp-accent:var(--wp-mint)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links,.sova-book-tool-list) a[href*="pet"]{--wp-accent:var(--wp-rose)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links,.sova-book-tool-list) a:is([href*="calculat"],[href*="helper"],[href*="kopilka"]){--wp-accent:var(--wp-blue)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links,.sova-book-appendix-items) a:is([href*="state-58"],[href*="join-58"]){--wp-accent:var(--wp-coral)!important}
html[data-winter] body :is(.nav-wrap,.bm-guide-nav,.site-back-nav,.sova-book-news-list) a:is([href*="creative"],[href*="ogonek"]){--wp-accent:var(--wp-orchid)!important}
html[data-winter] body :is(.nav-wrap,.bm-guide-nav,.site-back-nav) a[href*="sova58.html"]{--wp-accent:var(--wp-lavender)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links) a:is([href="index.html"],[href="/index.html"],[href="/"],[href="./"]){--wp-accent:var(--wp-ice)!important}
html[data-winter] body :is(.nav-wrap,.mobile-bottom-v424,.bm-guide-nav,.site-back-nav,.sova-book-toc,.sova-book-desktop-links) a:is(.sova-mail-menu-v1,[href^="sova-mail.html"],[href^="/sova-mail.html"]){--wp-accent:var(--wp-blue)!important}
html[data-winter] body .sova-book-tools{--wp-accent:var(--wp-blue)!important}
html[data-winter] body .sova-book-news{--wp-accent:var(--wp-gold)!important}
html[data-winter] body .bm-home-whats-new{--wp-accent:var(--wp-orchid)!important}
html[data-winter] body .bm-home-guide-links{--wp-accent:var(--wp-violet)!important}
/* The active surface has a luminous inner rim and a colored outer reflection. */
html[data-winter] body :is(.nav-wrap nav a.route-link,.bm-guide-nav a,.site-back-nav a,.sova-book-desktop-links>a,.sova-book-tool-list>a){
 background:linear-gradient(125deg,color-mix(in srgb,var(--wp-accent) 9%,var(--wp-paper)),var(--wp-pane))!important;
 border-color:color-mix(in srgb,var(--wp-accent) var(--wp-border-mix),var(--wp-line))!important;
 box-shadow:inset 3px 0 var(--wp-accent),inset 0 1px var(--wp-highlight),0 0 5px color-mix(in srgb,var(--wp-accent) 15%,transparent)!important;
}
html[data-winter] body :is(.nav-wrap nav a.route-link,.bm-guide-nav a,.site-back-nav a,.sova-book-desktop-links>a,.mobile-bottom-v424>a):is(.active,[aria-current="page"],:focus-visible){
 background:linear-gradient(125deg,color-mix(in srgb,var(--wp-accent) 20%,var(--wp-paper)),var(--wp-pane))!important;
 border-color:var(--wp-accent)!important;
 box-shadow:inset 3px 0 var(--wp-accent),inset 0 0 0 1px color-mix(in srgb,var(--wp-light-core) var(--wp-rim-mix),var(--wp-accent)),0 0 10px color-mix(in srgb,var(--wp-accent) var(--wp-halo),transparent)!important;
}
html[data-winter] body :is(.sova-book-news,.sova-book-tools,.bm-home-whats-new,.bm-home-guide-links,.calc-hub-group,.sova-events-changes-v1,.sova-book-appendix,.section-frame,.pet-stage){
 border-color:color-mix(in srgb,var(--wp-accent) var(--wp-border-mix),var(--wp-line))!important;
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wp-light-core) 35%,transparent),inset 0 1px 0 var(--wp-highlight),0 0 14px color-mix(in srgb,var(--wp-accent) var(--wp-halo),transparent),0 6px 18px var(--wp-shadow)!important;
}
html[data-winter] body #sovaTheme button[aria-pressed=true]{
 border-color:var(--wp-amber)!important;
 background:color-mix(in srgb,var(--wp-amber) 14%,var(--wp-pane))!important;
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wp-light-core) 56%,transparent),0 0 8px color-mix(in srgb,var(--wp-amber) 26%,transparent)!important;
}
html[data-winter] body #sovaTheme button{min-height:44px!important}
@media(max-width:740px){
 html[data-winter] body :is(.nav-wrap nav a.route-link,.bm-guide-nav a,.site-back-nav a,.sova-book-tool-list>a,.sova-book-news,.sova-book-tools,.bm-home-whats-new,.bm-home-guide-links,.calc-hub-group,.sova-events-changes-v1,.sova-book-appendix,.section-frame,.pet-stage){
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wp-accent) 35%,transparent),0 2px 6px var(--wp-shadow)!important;
 }
}
@media(hover:hover){
 html[data-winter] body :is(.nav-wrap nav a.route-link,.bm-guide-nav a,.site-back-nav a,.sova-book-tool-list>a):hover{
 border-color:var(--wp-accent)!important;
 box-shadow:inset 3px 0 var(--wp-accent),inset 0 0 0 1px color-mix(in srgb,var(--wp-light-core) 48%,transparent),0 0 9px color-mix(in srgb,var(--wp-accent) var(--wp-halo),transparent)!important;
 }
}
}
}`;
 document.head.prepend(crystalStyle);
 const layoutStyle=document.createElement('style');layoutStyle.id='sovaPortalLayoutAuditV1';
 layoutStyle.textContent=`
@layer sovaPortalLayoutAuditV1{
@media screen{
/* Layout and accessibility are independent of the selected seasonal palette. */
/* Keep the existing white image logo legible on a snowy background. */
html[data-winter=day] body .nav-wrap img.sidebar-exact-logo{
 filter:drop-shadow(0 1px 1px #54496d) drop-shadow(0 0 2px #62567c)!important;
}
html[data-winter] body #sova-online-v1{
 color:var(--wp-ink)!important;background:var(--wp-paper)!important;border-color:var(--wp-line)!important;
}
html[data-winter] body #sova-online-v1 :is(span,b,strong){color:inherit!important;-webkit-text-fill-color:currentColor!important}
/* Readable detail labels and comfortable touch controls on audited specialty pages. */
html[data-winter] body.mission-chronicle .mission-gen small{
 font-size:12px!important;line-height:1.35!important;font-weight:600!important;
}
html[data-winter] body :is(.inlinecheck,.toggle):has(> input[type="checkbox"]),
html[data-winter] body label:has(> #allowJoin5){
 min-height:44px!important;align-items:center!important;box-sizing:border-box!important;
}
html[data-winter] body :is(#allowJoin5,#allSpeed,#stockEnabled,#optResearchCommon){
 width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;
 flex:0 0 26px!important;align-self:center!important;accent-color:var(--wp-accent);
}
@media(max-width:600px){
 html[data-winter] body #seek,html[data-winter] body #volume{
  min-height:36px!important;box-sizing:border-box!important;cursor:pointer;
 }
 html[data-winter] body #volume{min-width:60px!important}
 html[data-winter] body :is(.viz-name,.viz-labels,.playerline,.player-state){font-size:11px!important;line-height:1.35!important}
}

html[data-winter] body :is(.breadcrumbs-v409,.sova-guide-breadcrumbs-v1){
 box-sizing:border-box!important;min-width:0!important;max-width:100%!important;
 padding-inline:12px!important;overflow-wrap:anywhere;clip-path:none!important;
}
html[data-winter] body .breadcrumbs-v409 > a{
 display:inline-flex!important;align-items:center!important;flex:0 0 auto!important;
 min-width:max-content!important;padding-inline:2px!important;margin-inline:0!important;
 text-indent:0!important;transform:none!important;clip-path:none!important;white-space:nowrap!important;
 -webkit-mask-image:none!important;mask-image:none!important;
}
html[data-winter] body .breadcrumbs-v409 > [aria-current="page"]{min-width:0!important;overflow-wrap:anywhere}
html[data-winter] body #calculatorsHub .calc-hub-open{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 min-height:36px!important;max-width:100%!important;box-sizing:border-box!important;
 padding:6px 12px!important;font-size:13px!important;font-weight:700!important;line-height:1.3!important;
 white-space:normal!important;text-align:center!important;overflow-wrap:anywhere;
 color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;
 border:1px solid color-mix(in srgb,var(--wp-accent) 70%,var(--wp-line))!important;
 background:var(--wp-pane)!important;text-shadow:none!important;border-radius:9px!important;
}
html[data-winter] body #calculatorsHub .calc-hub-card:focus-visible{
 outline:2px solid var(--wp-title)!important;outline-offset:3px!important;
}
html[data-winter] body :is(#bear-section-ribbon,#gear-theme-ribbon){
 display:grid!important;grid-template-columns:36px minmax(0,1fr) 36px!important;
 align-items:center!important;gap:6px!important;min-width:0!important;max-width:100%!important;
 box-sizing:border-box!important;isolation:isolate;overflow:hidden!important;
}
html[data-winter] body :is(#bear-section-ribbon .bear-ribbon-track,#gear-theme-ribbon .gear-ribbon-track){
 width:100%!important;min-width:0!important;max-width:100%!important;
 box-sizing:border-box!important;overflow-x:auto!important;overflow-y:hidden!important;
 padding:3px 2px 5px!important;position:relative!important;contain:paint;
 scrollbar-width:thin;overscroll-behavior-inline:contain;touch-action:pan-x pan-y;
}
html[data-winter] body :is(#bear-section-ribbon,#gear-theme-ribbon) > button{
 position:relative!important;inset:auto!important;transform:none!important;box-sizing:border-box!important;
 width:36px!important;min-width:36px!important;max-width:36px!important;min-height:40px!important;
 align-self:center!important;z-index:1!important;flex:none!important;
}
html[data-winter] body :is(#bear-section-ribbon,#gear-theme-ribbon) :is(a,button):focus-visible{
 outline:2px solid var(--wp-title)!important;outline-offset:-2px!important;
}
html[data-winter] body.bear-three-layout-v1 .bear-theme-slot{
 flex:0 0 auto!important;min-width:0!important;max-width:100%!important;align-self:center!important;
}
html[data-winter] body.bear-three-layout-v1 .bear-theme-slot .wp-bar{margin:0!important;padding:0!important}
html[data-winter] body.bear-three-layout-v1 .bear-portal-links{min-width:0!important;flex-wrap:wrap!important}
html[data-winter] body.bear-three-layout-v1{--bear3-sticky-offset:var(--sova-audit-nav-height,0px)!important}
html[data-winter] body.bear-three-layout-v1 #bear-section-ribbon{top:calc(var(--sova-audit-nav-height,0px) + 4px)!important;z-index:101!important}
html[data-winter] body :is(#mobileMenuToggle.sova-inline-menu-v1257,#mobileTopbar > #mobileMenuToggle,#sova-audit-mobile-nav .audit-nav-menu){
 color:var(--wp-ink)!important;-webkit-text-fill-color:var(--wp-ink)!important;
 background:var(--wp-paper)!important;border-color:color-mix(in srgb,var(--wp-accent) 75%,var(--wp-line))!important;
 text-shadow:none!important;min-height:44px!important;
}
html[data-winter] body :is(#mobileMenuToggle.sova-inline-menu-v1257,#mobileTopbar > #mobileMenuToggle)::after{
 color:var(--wp-ink)!important;-webkit-text-fill-color:var(--wp-ink)!important;text-shadow:none!important;
}
html[data-winter] body #sova-audit-mobile-nav{
 background:var(--wp-paper)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important;
}
html[data-winter] body #sova-audit-mobile-nav .audit-nav-menu{font-size:13px!important;min-width:58px!important}
html[data-winter] body #sova-audit-mobile-nav .site-search-box-v426{
 background:var(--wp-pane)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important;
}
html[data-winter] body #sova-audit-mobile-nav :is(input,button,a):focus-visible,
html[data-winter] body #mobileMenuToggle:focus-visible,
html[data-winter] body #sovaTheme button:focus-visible{
 outline:2px solid var(--wp-title)!important;outline-offset:2px!important;
}
html[data-winter] body #sova-audit-mobile-nav input::placeholder{color:var(--wp-ink)!important;opacity:.76}
html[data-winter] body #sova-audit-mobile-nav .audit-nav-drawer{background:var(--wp-paper)!important;border-color:var(--wp-line)!important}
html[data-winter] body #sova-audit-mobile-nav .audit-nav-drawer a{
 color:var(--wp-ink)!important;-webkit-text-fill-color:currentColor!important;background:var(--wp-pane)!important;
 border-color:var(--wp-line)!important;min-height:44px!important;
}
html[data-winter] body #sova-audit-mobile-nav .audit-nav-drawer a[aria-current]{
 border-color:var(--wp-accent)!important;box-shadow:inset 0 0 0 1px var(--wp-accent)!important;
}
@media(max-width:920px){
 html[data-winter]:not(.force-desktop-root) body.sova-audit-legacy-nav.bear-three-layout-v1 > .bear-portal-bar{
  display:flex!important;position:relative!important;inset:auto!important;z-index:1!important;flex-wrap:nowrap!important;
  align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:0!important;
  padding:8px 12px!important;box-sizing:border-box!important;min-width:0!important;
 }
 html[data-winter]:not(.force-desktop-root) body.sova-audit-legacy-nav.bear-three-layout-v1 > .bear-portal-bar .bear-portal-links{display:none!important}
 html[data-winter]:not(.force-desktop-root) body.sova-audit-legacy-nav.bear-three-layout-v1 .bear-portal-brand{
  flex:1 1 auto!important;min-width:0!important;white-space:normal!important;line-height:1.25!important;
  font-size:clamp(11px,3.8vw,15px)!important;overflow-wrap:normal!important;
 }
 html[data-winter]:not(.force-desktop-root) body.bear-three-layout-v1 .bear-theme-slot #sovaTheme button{
  min-height:40px!important;padding:5px 8px!important;gap:4px!important;
 }
 html[data-winter]:not(.force-desktop-root) body #sova-audit-mobile-nav{
  z-index:125!important;grid-template-columns:auto minmax(0,1fr)!important;gap:6px!important;padding:7px 10px!important;
 }
 html[data-winter]:not(.force-desktop-root) body #sova-audit-mobile-nav .site-search-box-v426{min-width:0!important;min-height:44px!important}
 html[data-winter]:not(.force-desktop-root) body #calculatorsHub .calc-hub-open{min-height:40px!important;padding:7px 10px!important}
}
@media(max-width:420px){
 html[data-winter] body :is(#bear-section-ribbon,#gear-theme-ribbon){grid-template-columns:36px minmax(0,1fr) 36px!important;gap:3px!important;padding:5px!important}
 html[data-winter] body .breadcrumbs-v409{padding-inline:10px!important;font-size:12px!important;gap:5px!important}
}
}
}
`;
 document.head.prepend(layoutStyle);


 for(const [el,image,position,size,repeat,color] of artwork){
  el.style.setProperty('background-image',image,'important');
  el.style.setProperty('background-position',position,'important');
  el.style.setProperty('background-size',size,'important');
  el.style.setProperty('background-repeat',repeat,'important');
  el.style.setProperty('background-color',color,'important');
 }
 const button=document.createElement('div');button.id='sovaTheme';button.setAttribute('role','group');button.setAttribute('aria-label','Оформление сайта');
 const bar=document.createElement('div');bar.className='wp-bar';
 const choices=[['day','День','Снежное сияние — светлая тема','<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'],['night','Ночь','Полярная ночь — тёмная тема','<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>']];
 for(const [mode,name,title,art] of choices){const el=document.createElement('button');el.type='button';el.dataset.mode=mode;el.title=title;el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg><span>'+name+'</span>';el.addEventListener('click',e=>{e.stopPropagation();set(mode);try{localStorage.setItem(key,mode)}catch(e){}});button.append(el)}
 function set(mode){
  const day=mode==='day', next=day?'day':'night';if(root.dataset.winter!==next)root.dataset.winter=next;
  // The rare dossier's paper frame is decorative, not the portrait image.
  // Keep the approved light frame in day mode; stop pinning its old paper texture in night mode.
  for(const [el,image,position,size,repeat,color] of artwork){
   const rareFrame=el.matches('.epic-page.polar-archive .epic-portrait-wrap');
   const rarePaper=el.matches('.epic-page.polar-archive :is(.polar-masthead,.epic-hero,.epic-section)');
   if(!rareFrame&&!rarePaper)continue;
   if((rareFrame&&day)||(rarePaper&&!day)){el.style.setProperty('background-image',image,'important');el.style.setProperty('background-color',color,'important')}
   else{el.style.removeProperty('background-image');el.style.removeProperty('background-color')}
  }

  for(const el of button.children)el.setAttribute('aria-pressed',String(el.dataset.mode===root.dataset.winter));
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=day?'#f1edf8':'#0d1228';
 }
 function restore(){try{set(localStorage.getItem(key))}catch(e){set('night')}}
 restore();
 window.addEventListener('storage',e=>{if(e.key===key)restore()});
 window.addEventListener('pageshow',restore);
 function mount(){
  const furnace=document.getElementById('furnace-panel')?.shadowRoot;
  if(furnace&&!furnace.querySelector('#wpFurnace')){
   const css=document.createElement('style');css.id='wpFurnace';
   css.textContent=`@media screen{
    main,nav,details,select,input,option,button,.calc-total-v378,.calc-res-grid-v378>div,.fire-building-card,.calc-step-v378,.calc-refining-grid-v1>div,td,th{
     background:var(--wp-pane)!important;color:var(--wp-ink)!important;border-color:var(--wp-line)!important
    }
    main{background:linear-gradient(140deg,var(--wp-paper),var(--wp-pane))!important;box-shadow:inset 0 0 0 1px var(--wp-accent)}
    main :is(span,label,small,h1,h2,h3,a,p,b,div,strong,summary,dt,dd,em,li,output){color:var(--wp-ink)!important}
    nav a[aria-current]{background:var(--wp-accent)!important;color:#122541!important}
    nav a:not([aria-current]){background:var(--wp-paper)!important}
   }`;furnace.append(css);
  }

  placeButton();
 }
 function placeButton(){
  const slot=document.querySelector('.bear-theme-slot');
  if(slot){
   if(button.parentElement!==bar)bar.append(button);
   if(bar.parentElement!==slot)slot.append(bar);
   return;
  }
  const search=document.querySelector('.site-search-box-v426');
  if(search&&search.parentElement&&innerWidth>700&&search.getBoundingClientRect().width>180){
   const host=search.parentElement;host.classList.add('wp-search-host');if(button.parentElement!==host)search.after(button);bar.remove();
  }else{
   const main=document.querySelector('main.page > .main,body[data-sova-audit-merger] > .wrap')||document.querySelector('main')||document.querySelector('.wrap')||document.body;
   if(!bar.isConnected||button.parentElement!==bar){bar.append(button);main.prepend(bar)}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 window.addEventListener('load',mount,{once:true});
 let frame;
 window.addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(placeButton)},{passive:true});
})();
/* A decorative footer stamp only. No changes to routes, controls or readings. */
(function(){
 'use strict';
 if(window.__sovaPortalFooterOwlV1||window.top!==window.self)return;
 window.__sovaPortalFooterOwlV1=true;
 const onPage=new Set(["404.html","alliance-battle-calculator.html","alliance-championship.html","alliance-mobilization.html","alliance-showdown.html","alliance.html","arena.html","armament-competition.html","beacon.html","bear-helper.html","bear.html","brothers-in-arms.html","buildings-after-fire.html","buildings-before-fire.html","buildings.html","calculators.html","canyon-clash.html","castle.html","cheats.html","chief-gear-calculator.html","crazy-joe.html","creative-amoress-painting.html","creative-boss-joe.html","creative-boss-little-furnace.html","creative-corner.html","creative-hitman-album.html","creative-mama-dzha.html","creative-roman48.html","creative-solnechny-zamok.html","dreams.html","endless-trial.html","essence-mithril-calculator.html","events.html","expert-agnes-preview.html","expert-baldur-preview.html","expert-cyrille-preview.html","expert-fabian-preview.html","expert-gareth-preview.html","expert-holger-preview.html","expert-kathy-preview.html","expert-romulus-preview.html","expert-ronne-preview.html","expert-valeria-preview.html","experts.html","exploration.html","faq.html","farm.html","fire-furnace-calculator.html","fishing.html","forts.html","foundry.html","frostfire-mine.html","furnace-1-30.html","furnace-calculator.html","furnace-extra-buildings.html","furnace-fc1-5.html","furnace-fc5-10.html","gear.html","ginas-revenge.html","governor-orders.html","governor.html","hero-ahmose.html","hero-aiden.html","hero-aisling.html","hero-alonso.html","hero-bahiti.html","hero-bertha.html","hero-blanchette.html","hero-bradley.html","hero-cara.html","hero-charlie.html","hero-cloris.html","hero-dominic.html","hero-edith.html","hero-eleanor17.html","hero-eleonora.html","hero-elif.html","hero-estrella.html","hero-eugene.html","hero-flint.html","hero-flora.html","hero-fred.html","hero-freya.html","hero-gatot.html","hero-generation-01.html","hero-generation-02.html","hero-generation-03.html","hero-generation-04.html","hero-generation-05.html","hero-generation-06.html","hero-generation-07.html","hero-generation-08.html","hero-generation-09.html","hero-generation-10.html","hero-generation-11.html","hero-generation-12.html","hero-generations.html","hero-gina.html","hero-gisela.html","hero-gordon.html","hero-greg.html","hero-gregory.html","hero-gwen.html","hero-hank.html","hero-hector.html","hero-hendrik.html","hero-hervor.html","hero-jasser.html","hero-jeronimo.html","hero-jessie.html","hero-karol.html","hero-ligeia.html","hero-ling-xue.html","hero-lloyd.html","hero-logan.html","hero-lumak-bokan.html","hero-lynn.html","hero-magnus.html","hero-mia.html","hero-molly.html","hero-natalia.html","hero-norah.html","hero-patrick.html","hero-philly.html","hero-reina.html","hero-renee.html","hero-rufus.html","hero-seigel.html","hero-seo-yoon.html","hero-sergey.html","hero-smith.html","hero-sonya.html","hero-ursar.html","hero-viveca.html","hero-vulcanus.html","hero-wayne.html","hero-wu-ming.html","hero-xura.html","hero-zinman.html","heroes.html","index.html","island.html","join-58.html","k-vam-na-ogonek.html","labyrinth.html","madam-ugu.html","mails.html","mercenary-prestige.html","newbie.html","news-58-live.html","news-elena.html","news-halloween-2026.html","news-ru.html","news-update-2026-10-19.html","news.html","ogonek-ataman.html","ogonek-mish-gun.html","ogonek-zimbabe.html","ogonek.html","other.html","pet-arctic-wolf.html","pet-cave-hyena.html","pet-cave-lion.html","pet-frost-chameleon.html","pet-frost-gorilla.html","pet-giant-elk.html","pet-giant-tapir.html","pet-iron-rhino.html","pet-mammoth.html","pet-musk-ox.html","pet-saber-tooth-tiger.html","pet-snow-ape.html","pet-snow-leopard.html","pet-titan-roc.html","pets.html","predictions.html","president-guide.html","research.html","resources.html","site-updates.html","skhvatka.html","snowplow.html","sova-mail.html","sova-predskazatelnitsa.html","sova58.html","state-58.html","state-merger.html","state-positions.html","state-power.html","state-transfer.html","svs-kopilka.html","svs-prep.html","svs.html","troops.html","tundra-trade-route.html","whitefox-elena-38-39.html","whitefox-elena-40-41.html","whitefox-elena-42.html","whitefox-elena-43.html","whitefox-elena-44-45.html","whitefox-elena-46-47.html","whitefox-elena-49.html","winter-siege.html"]);
 const page=location.pathname.split('/').filter(Boolean).pop()||'index.html';
 let host,stamp,end,timer;
 const seen=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
 const conventional=()=>Array.from(document.querySelectorAll('footer:not([role="dialog"]),.footnote,.news-footer,p.footer')).filter(e=>seen(e)&&!e.closest('[hidden],dialog,aside,nav,form,[role="dialog"]')).at(-1);
 function isLight(target){
  for(let e=target;e&&e.nodeType===1;e=e.parentElement){
   const parts=getComputedStyle(e).backgroundColor.match(/[\d.]+/g)?.map(Number);
   if(parts?.length>=3&&(parts[3]??1)>.38)return (parts[0]*.2126+parts[1]*.7152+parts[2]*.0722)>162;
  }
  return false;
 }
 function settle(){
  const b=document.body;
  if(!b||page==='index.html'||!onPage.has(page)&&!b.classList.contains('error-404-v410'))return;
  if(!stamp){
   const link=document.createElement('link');link.rel='stylesheet';link.href='/sova-portal-footer-owl-v1.css?v=1';
   link.setAttribute('data-sova-footer-owl','');document.head.append(link);
   stamp=document.createElement('span');stamp.className='sova-portal-footer-owl';stamp.setAttribute('aria-hidden','true');
  }
  const global=Array.from(document.querySelectorAll('.site-footer-v256')).find(seen);
  const settings=document.getElementById('sova-settings-footer-v1');
  const mobile=matchMedia('(max-width:820px)').matches&&!document.documentElement.classList.contains('force-desktop-root');
  const loose=page==='creative-hitman-album.html'||page==='state-merger.html';
  let desired=loose?null:mobile&&seen(global)&&seen(settings)?settings:global||conventional();
  if(!desired){
   if(!end){
    end=document.createElement('div');end.className='sova-portal-owl-end';end.setAttribute('aria-hidden','true');
    const root=Array.from(b.querySelectorAll('main, :scope > .wrap, :scope > .page')).find(seen);
    (loose?b:root||b).append(end);
   }
   desired=end;
  }
  if(desired===host&&stamp.isConnected)return;
  if(host){host.classList.remove('sova-portal-owl-host');host.removeAttribute('data-sova-owl-light');host.style.removeProperty('--sova-footer-pad')}
  host=desired;
  host.style.setProperty('--sova-footer-pad',getComputedStyle(host).paddingInlineEnd);
  host.toggleAttribute('data-sova-owl-light',isLight(host));
  host.classList.add('sova-portal-owl-host');host.append(stamp);
  if(end&&host!==end){end.remove();end=null}
 }
 function replay(){clearTimeout(timer);timer=setTimeout(settle,100)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',settle,{once:true});else settle();
 if(document.readyState!=='complete')window.addEventListener('load',settle,{once:true});
 setTimeout(settle,450);setTimeout(settle,1400);setTimeout(settle,2300);
 window.addEventListener('resize',replay,{passive:true});
})();

/* Private local recent materials; only load when a portal account session exists. */
(function(){try{if(window.top!==window.self||!localStorage.getItem('sova-portal-account-v1')||window.__sovaPortalRecentV1||document.querySelector('script[data-sova-portal-recent]'))return;var s=document.createElement('script');s.src='/portal-recent.js?v=1';s.defer=true;s.setAttribute('data-sova-portal-recent','');document.head.appendChild(s)}catch(_){}})();
