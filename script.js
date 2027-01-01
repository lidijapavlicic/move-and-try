const SUPABASE_URL = "https://pdyngeaykfpybeafjtpw.supabase.co";
const SUPABASE_KEY = "sb_publishable_liv_WfA9YbjizQvpOrB68w_mkVgR_WK";


/* =========================
   TRY VERDICT
========================= */

function getTrySlug() {

    const guideSlug = document.querySelector('.verdict[data-try-slug]')?.dataset.trySlug;

    if (guideSlug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guideSlug)) {
        return guideSlug;
    }

    const path = window.location.pathname.toLowerCase();

    const fileName =
        path.split("/").pop();

    if (!fileName || !fileName.startsWith("try-")) {
        return null;
    }

    return fileName
        .replace("try-", "")
        .replace(".html", "");
}


function getVoteKey(trySlug) {
    return `moveandtry_vote_${trySlug}`;
}


/* =========================
   LOAD VOTES
========================= */

async function loadTryVotes(trySlug) {

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/try_votes?try_slug=eq.${trySlug}&select=verdict`,
        {
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`
            }
        }
    );

    if (!response.ok) {

        const error = await response.text();

        console.error(
            "Could not load votes:",
            response.status,
            error
        );

        return;
    }

    const votes = await response.json();

    const counts = {
        loved: 0,
        unsure: 0,
        hated: 0
    };

    votes.forEach(vote => {

        if (counts[vote.verdict] !== undefined) {
            counts[vote.verdict]++;
        }

    });

    const lovedCount =
        document.getElementById("count-loved");

    const unsureCount =
        document.getElementById("count-unsure");

    const hatedCount =
        document.getElementById("count-hated");

    const totalTried =
        document.getElementById("total-tried");

    if (lovedCount) {
        lovedCount.textContent = counts.loved;
    }

    if (unsureCount) {
        unsureCount.textContent = counts.unsure;
    }

    if (hatedCount) {
        hatedCount.textContent = counts.hated;
    }

    if (totalTried) {

        totalTried.textContent =
            counts.loved +
            counts.unsure +
            counts.hated;

    }
}


/* =========================
   SUBMIT VOTE
========================= */

async function submitTryVote(trySlug, verdict) {

    const voteKey =
        getVoteKey(trySlug);

    const existingVote =
        localStorage.getItem(voteKey);

    if (existingVote) {
        return;
    }

    const message =
        document.getElementById("verdict-message");

    const isCroatian =
        document.documentElement.lang === "hr";

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/try_votes`,
        {
            method: "POST",
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                try_slug: trySlug,
                verdict: verdict
            })
        }
    );

    if (!response.ok) {

        const error = await response.text();

        console.error(
            "Could not submit vote:",
            response.status,
            error
        );

        if (message) {
            message.textContent =
                isCroatian
                    ? "Nešto je pošlo po zlu. Pokušaj ponovno."
                    : "Something went wrong. Please try again.";
        }

        return;
    }

    localStorage.setItem(
        voteKey,
        verdict
    );


    /* =========================
       GOOGLE ANALYTICS — VERDICT
    ========================= */

    if (typeof gtag === "function") {

        gtag("event", "try_verdict", {
            try_name: trySlug,
            verdict: verdict,
            language: isCroatian ? "hr" : "en"
        });

    }

    markSelectedVerdict(verdict);

    await loadTryVotes(trySlug);

    if (message) {

        const messages = isCroatian
            ? {
                loved: "❤️ Ovaj TRY ti je bio pun pogodak.",
                unsure: "🤔 I to je odgovor. Možda vrijedi probati još jednom.",
                hated: "😂 Savršeno. Sad znaš."
            }
            : {
                loved: "❤️ Looks like this TRY was worth it.",
                unsure: "🤔 That's an answer too. Maybe it's worth another try.",
                hated: "😂 Perfect. Now you know."
            };

        message.textContent =
            messages[verdict] || "";
    }
}


/* =========================
   SELECTED VERDICT
========================= */

function markSelectedVerdict(verdict) {

    const buttons =
        document.querySelectorAll(".verdict-card");

    buttons.forEach(button => {

        button.disabled = true;

        if (button.dataset.verdict === verdict) {
            button.classList.add("selected");
        }

    });
}


/* =========================
   VERDICT BUTTONS
========================= */

const verdictButtons =
    document.querySelectorAll(".verdict-card");

const currentTrySlug =
    getTrySlug();

if (currentTrySlug) {

    verdictButtons.forEach(button => {

        button.addEventListener("click", async () => {

            const verdict =
                button.dataset.verdict;

            await submitTryVote(
                currentTrySlug,
                verdict
            );

        });

    });

}


/* =========================
   INITIAL LOAD
========================= */

if (
    currentTrySlug &&
    document.getElementById("total-tried")
) {

    loadTryVotes(currentTrySlug);

    const voteKey =
        getVoteKey(currentTrySlug);

    const existingVote =
        localStorage.getItem(voteKey);

    if (existingVote) {
        markSelectedVerdict(existingVote);
    }

}


/* =========================
   SURPRISE ME
========================= */

const tries = [
    "running.html",
    "pole-dance.html"
];

function surpriseMe() {

    const randomIndex =
        Math.floor(Math.random() * tries.length);

    const randomTry =
        tries[randomIndex];

    window.location.href =
        randomTry;
}


/* =========================
   WHAT SHOULD WE TRY NEXT?
========================= */

const tryForm =
    document.getElementById("try-form");

if (tryForm) {

    tryForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const input = document.getElementById("try-input");
        const message = document.getElementById("suggestion-message");
        const submitButton = tryForm.querySelector('button[type="submit"]');
        const suggestion = input.value.trim();
        const isCroatian = document.documentElement.lang.toLowerCase() === "hr";
        const defaultLabel = isCroatian ? "POŠALJI →" : "SEND →";

        if (!suggestion || submitButton.disabled) {
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = isCroatian ? "ŠALJE SE..." : "SENDING...";
        message.textContent = "";

        try {
            const response = await fetch(
                `${SUPABASE_URL}/rest/v1/try_suggestions`,
                {
                    method: "POST",
                    headers: {
                        apikey: SUPABASE_KEY,
                        Authorization: `Bearer ${SUPABASE_KEY}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ suggestion: suggestion })
                }
            );

            if (!response.ok) {
                const error = await response.text();
                console.error("Could not submit suggestion:", response.status, error);
                throw new Error(`Submission failed (${response.status})`);
            }

            input.value = "";
            message.textContent = isCroatian
                ? "Primljeno! Možda baš ovo postane naš sljedeći TRY. 👀"
                : "Got it. Maybe this will be our next TRY. 👀";
            submitButton.textContent = isCroatian ? "POSLANO ✓" : "SENT ✓";

            setTimeout(() => {
                submitButton.disabled = false;
                submitButton.textContent = defaultLabel;
            }, 2500);

        } catch (error) {
            console.error("Suggestion submission failed:", error);
            message.textContent = isCroatian
                ? "Nešto je pošlo po zlu. Pokušaj ponovno."
                : "Something went wrong. Please try again.";
            submitButton.disabled = false;
            submitButton.textContent = defaultLabel;
        }
    });
}


/* =========================
   SHARE EXPERIENCE FORM
========================= */

const experienceForm =
    document.getElementById("experience-form");

if (experienceForm) {

    experienceForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const isCroatian =
                document.documentElement.lang === "hr";

            const submitButton =
                experienceForm.querySelector(".share-submit");

            const status =
                document.getElementById("experience-form-status");

            submitButton.disabled = true;

            submitButton.textContent =
                isCroatian
                    ? "ŠALJEM..."
                    : "SHARING...";

            try {

                const response =
                    await fetch(
                        experienceForm.action,
                        {
                            method: "POST",
                            body: new FormData(experienceForm),
                            headers: {
                                "Accept": "application/json"
                            }
                        }
                    );

                if (response.ok) {

                    if (isCroatian) {

                        experienceForm.innerHTML = `
                            <div class="share-success">

                                <p class="section-label">
                                    ISKUSTVO POSLANO
                                </p>

                                <h2>
                                    HVALA TI<br>
                                    ŠTO SI GA PODIJELIO/LA.
                                </h2>

                                <p>
                                    Probao/la si. Podijelio/la si.
                                </p>

                                <p>
                                    Možda će tvoje iskustvo pomoći
                                    nekome drugome da napravi prvi korak.
                                </p>

                                <a
                                    href="/hr/"
                                    class="share-success-link"
                                >
                                    NATRAG NA MOVE & TRY →
                                </a>

                            </div>
                        `;

                    } else {

                        experienceForm.innerHTML = `
                            <div class="share-success">

                                <p class="section-label">
                                    EXPERIENCE SHARED
                                </p>

                                <h2>
                                    THANK YOU<br>
                                    FOR SHARING.
                                </h2>

                                <p>
                                    You tried it. You shared it.
                                </p>

                                <p>
                                    Maybe your experience will help
                                    someone else take their first step.
                                </p>

                                <a
                                    href="/"
                                    class="share-success-link"
                                >
                                    BACK TO MOVE & TRY →
                                </a>

                            </div>
                        `;

                    }

                    window.scrollTo({
                        top: experienceForm.offsetTop - 80,
                        behavior: "smooth"
                    });

                } else {

                    throw new Error(
                        "Submission failed"
                    );

                }

            } catch (error) {

                status.textContent =
                    isCroatian
                        ? "Nešto je pošlo po zlu. Pokušaj ponovno."
                        : "Something went wrong. Please try again.";

                submitButton.disabled = false;

                submitButton.textContent =
                    isCroatian
                        ? "PODIJELI SVOJE ISKUSTVO →"
                        : "SHARE MY EXPERIENCE →";

            }

        }
    );

}


/* =========================
   LANGUAGE
========================= */

const LANGUAGE_KEY =
    "moveandtry_language";

function getPreferredLanguage() {

    const savedLanguage =
        localStorage.getItem(LANGUAGE_KEY);

    if (savedLanguage) {
        return savedLanguage;
    }

    const browserLanguage =
        navigator.language ||
        navigator.userLanguage ||
        "en";

    return browserLanguage
        .toLowerCase()
        .startsWith("hr")
        ? "hr"
        : "en";
}


function setLanguage(language) {

    localStorage.setItem(
        LANGUAGE_KEY,
        language
    );

}


/* =========================
   WHAT'S NEW
========================= */

const moveAndTryUpdates = {
    en: [
        {
            category: "MOVE",
            activity: "horse-riding",
            contentType: "EXPERIENCE",
            order: 4,
            title: "HORSE RIDING",
            text: "From her first encounters with horses in Maksimir Park to a lifelong love that began in childhood. Read Kristina’s story.",
            link: "horse-riding-experience-kristina.html",
            action: "READ THE EXPERIENCE →"
        },
        {
            category: "LEARN",
            activity: "mediation",
            contentType: "GUIDE",
            order: 3,
            title: "MEDIATION",
            text: "When talking gets you nowhere, discover a different way to resolve conflict.",
            link: "mediation-guide.html",
            action: "READ THE GUIDE →"
        },
        {
            category: "MOVE",
            activity: "pole-dance",
            contentType: "GUIDE",
            order: 2,
            title: "POLE DANCE",
            text: "You don't need to be strong. You don't need to be flexible. You just need to be curious enough to try.",
            link: "try-pole-dance.html",
            action: "READ THE GUIDE →"
        },
        {
            category: "MOVE",
            activity: "running",
            contentType: "GUIDE",
            order: 1,
            title: "RUNNING",
            text: "You don't need to become a runner. Let's just see if you like running.",
            link: "try-running.html",
            action: "READ THE GUIDE →"
        }
    ],

    hr: [
        {
            category: "KRETANJE",
            activity: "horse-riding",
            contentType: "ISKUSTVO",
            order: 4,
            title: "JAHANJE",
            text: "Od prvih susreta s konjima u Maksimiru do ljubavi koja traje od djetinjstva. Pročitaj Kristininu priču.",
            link: "horse-riding-experience-kristina.html",
            action: "PROČITAJ ISKUSTVO →"
        },
        {
            category: "UČENJE",
            activity: "mediation",
            contentType: "VODIČ",
            order: 3,
            title: "MEDIJACIJA",
            text: "Kad razgovor više ne vodi nikamo, otkrij drukčiji način rješavanja sukoba.",
            link: "mediation-guide.html",
            action: "PROČITAJ VODIČ →"
        },
        {
            category: "KRETANJE",
            activity: "pole-dance",
            contentType: "VODIČ",
            order: 2,
            title: "POLE DANCE",
            text: "Ne treba ti snaga. Ne treba ti fleksibilnost. Samo malo znatiželje da probaš.",
            link: "try-pole-dance.html",
            action: "PROČITAJ VODIČ →"
        },
        {
            category: "KRETANJE",
            activity: "running",
            contentType: "VODIČ",
            order: 1,
            title: "TRČANJE",
            text: "Ne moraš postati trkač. Samo ćemo vidjeti sviđa li ti se trčanje.",
            link: "try-running.html",
            action: "PROČITAJ VODIČ →"
        }
    ]
};


/*
   PUBLISHING RULE

   Each published entry has its own order.
   Only the two newest entries are displayed.
   The activity field controls the photo styling.
*/


function loadLatestUpdate() {

    const firstCard =
        document.getElementById("latest-update");

    if (!firstCard) {
        return;
    }

    const language =
        document.documentElement.lang === "hr"
            ? "hr"
            : "en";

    const latestUpdates =
        [...moveAndTryUpdates[language]]
            .sort((a, b) => b.order - a.order)
            .slice(0, 2);

    firstCard.parentElement
        .querySelectorAll(".latest-update-generated")
        .forEach(card => card.remove());

    latestUpdates.forEach((update, index) => {

        const card = index === 0
            ? firstCard
            : document.createElement("a");

        if (index > 0) {

            card.className =
                "new-card latest-update-generated";

            card.innerHTML = `
                <span class="new-type"></span>
                <h3></h3>
                <p></p>
                <span class="new-action"></span>
            `;

            firstCard.parentElement.appendChild(card);
        }

        /*
           Keep photo classes tied to the activity,
           not to the guide or experience URL.
        */

        card.classList.add("latest-update-card");

        [...card.classList]
            .filter(name =>
                name.startsWith("latest-update-") &&
                name !== "latest-update-card" &&
                name !== "latest-update-generated"
            )
            .forEach(name => card.classList.remove(name));

        card.classList.add(
            `latest-update-${update.activity}`
        );

        // Mediation uses the same two photographs as the LEARN card.
        // The animation and overlay are scoped to this WHAT'S NEW card.
        if (update.activity === "mediation") {
            card.classList.add("latest-update-mediation");
        }

        card.dataset.try =
            update.activity;

        card.dataset.contentType =
            update.contentType;

        card.href =
            update.link;

        card.querySelector(".new-type").textContent =
            `TRY · ${update.category} · ${update.contentType}`;

        card.querySelector("h3").textContent =
            update.title;

        card.querySelector("p").textContent =
            update.text;

        card.querySelector(".new-action").textContent =
            update.action;

    });
}


loadLatestUpdate();

// WHAT'S NEW — MEDIATION: same 12-second photo cycle as LEARN.
(function setupMediationLatestUpdatePhotos() {
    if (document.getElementById("mediation-latest-update-style")) return;

    const style = document.createElement("style");
    style.id = "mediation-latest-update-style";
    style.textContent = `
        .new-card.latest-update-mediation {
            position: relative;
            isolation: isolate;
            overflow: hidden;
            background: #17191a;
            color: #fff;
        }
        .new-card.latest-update-mediation::before,
        .new-card.latest-update-mediation::after {
            content: "";
            position: absolute;
            inset: 0;
            z-index: -1;
            pointer-events: none;
        }
        .new-card.latest-update-mediation::before {
            background:
                linear-gradient(180deg, rgba(9,11,13,.46) 0%, rgba(9,11,13,.60) 48%, rgba(9,11,13,.88) 100%),
                url("/images/learn-mediation-connection.jpg") center 54% / cover no-repeat;
            animation: mediationLatestPhotoFirst 12s ease-in-out infinite;
        }
        .new-card.latest-update-mediation::after {
            background:
                linear-gradient(180deg, rgba(9,11,13,.46) 0%, rgba(9,11,13,.60) 48%, rgba(9,11,13,.88) 100%),
                url("/images/learn-mediation-handshake.jpg") center 62% / cover no-repeat;
            animation: mediationLatestPhotoSecond 12s ease-in-out infinite;
        }
        .new-card.latest-update-mediation .new-type,
        .new-card.latest-update-mediation h3,
        .new-card.latest-update-mediation p,
        .new-card.latest-update-mediation .new-action {
            color: #fff;
        }
        @keyframes mediationLatestPhotoFirst {
            0%, 42% { opacity: 1; }
            50%, 92% { opacity: 0; }
            100% { opacity: 1; }
        }
        @keyframes mediationLatestPhotoSecond {
            0%, 42% { opacity: 0; }
            50%, 92% { opacity: 1; }
            100% { opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
            .new-card.latest-update-mediation::before { animation: none; opacity: 1; }
            .new-card.latest-update-mediation::after { animation: none; opacity: 0; }
        }
    `;
    document.head.appendChild(style);
})();


/* Shared public navigation — one order on every page. */
(function projectNavigation(){
    const hr = document.documentElement.lang.toLowerCase().startsWith("hr");
    const prefix = hr ? "/hr/" : "/";
    const about = prefix + "about-move-and-try.html";
    const journal = prefix + "journal.html";
    const page = location.pathname;
    const items = [
        {key:"discover",href:prefix+"#find-your-try",label:hr?"OTKRIJ":"DISCOVER"},
        {key:"contribute",href:prefix+"#be-part-of-it",label:hr?"BUDI DIO PRIČE":"BE PART OF IT"},
        {key:"where",href:prefix+"#where-to-try",label:hr?"GDJE PROBATI":"WHERE TO TRY"},
        {key:"app",href:prefix+"#move-try-app",label:"APP"},
        ...(hr?[{key:"experience",href:"/hr/experience/",label:"EXPERIENCE"}]:[]),
        {key:"journal",href:journal,label:"THE JOURNAL / TALKS"},
        {key:"next",href:"/next/",label:"NEXT",description:hr?"NEXT – za djecu, mlade i roditelje":"NEXT – for children, teens and parents (Croatian)"}
    ];
    const aboutItem={key:"about",href:about,label:hr?"O MOVE&TRY":"ABOUT MOVE&TRY"};
    function keyOf(a){
        const label=a.textContent.trim().toUpperCase();
        if(label==="EN"||label==="HR")return "";
        let u;try{u=new URL(a.getAttribute("href")||"",location.href);}catch{return "";}
        if(u.origin!==location.origin)return "";
        if(/^\/next(?:\/index\.html|\/)?$/.test(u.pathname))return "next";
        if(u.hash==="#find-your-try"||label==="OTKRIJ"||label==="DISCOVER")return "discover";
        if(u.hash==="#be-part-of-it"||label==="BUDI DIO PRIČE"||label==="BE PART OF IT")return "contribute";
        if(u.hash==="#where-to-try"||/^(\/hr)?\/where-to-try\.html$/.test(u.pathname))return "where";
        if(label==="APP"||u.hash==="#move-try-app"||/^\/app(?:\/|\/index\.html)?$/.test(u.pathname))return "app";
        if(/^(\/hr)?\/experience(?:\/index\.html|\/)?$/.test(u.pathname)||label==="EXPERIENCE")return "experience";
        if(/^(\/hr)?\/journal(?:\.html|\/)?$/.test(u.pathname))return "journal";
        if(/^(\/hr)?\/(?:behind|about)-move-and-try\.html$/.test(u.pathname))return "about";
        return "";
    }
    function apply(a,item,isMobile=false){
        a.href=item.href;
        a.textContent=item.label;
        if(item.key==="next"){
            a.setAttribute("hreflang","hr");a.setAttribute("aria-label",item.description);a.title=item.description;
            if(isMobile){
                const sub=document.createElement("small");
                sub.textContent=hr?"Za djecu, mlade i roditelje":"For children, teens and parents · Croatian";
                sub.style.cssText="display:block;font-size:12px;font-weight:500;letter-spacing:0;margin-top:4px";
                a.append(sub);
            }
        }
        a.classList.remove("nav-active");
        a.removeAttribute("aria-current");
        if((item.key==="journal"&&(page===journal||page.startsWith(prefix+"journal/")))||
           (item.key==="experience"&&page.startsWith("/hr/experience/"))||
           (item.key==="about"&&(page===about||page===prefix+"behind-move-and-try.html"))){
            a.setAttribute("aria-current","page");
        }
        return a;
    }
    function sync(nav,isMobile){
        if(!nav)return;
        const links=Array.from(nav.querySelectorAll("a[href]"));
        // Only normal MOVE&TRY navigation; never editor, NEXT or unrelated menus.
        if(!links.some(a=>keyOf(a)==="journal"))return;
        const desired=isMobile?[...items,aboutItem]:items;
        const fragment=document.createDocumentFragment();
        for(const item of desired){
            const matches=links.filter(a=>keyOf(a)===item.key);
            const a=matches[0]||document.createElement("a");
            matches.slice(1).forEach(n=>n.remove());
            fragment.append(apply(a,item,isMobile));
        }
        links.filter(a=>keyOf(a)&&!desired.some(i=>i.key===keyOf(a))).forEach(a=>a.remove());
        nav.insertBefore(fragment,nav.firstChild);
    }
    sync(document.querySelector(".site-header .desktop-nav"),false);
    sync(document.querySelector(".mobile-menu nav"),true);
    // NEXT remains discoverable on all standard MOVE&TRY pages.
    const footer=document.querySelector(".site-footer");
    const isMoveTryNav=Array.from(document.querySelectorAll(".site-header .desktop-nav a[href]")).some(a=>keyOf(a)==="journal");
    if(footer&&isMoveTryNav&&!footer.querySelector('a[href="/next/"]')){
        const row=document.createElement("p");
        row.className="footer-next";
        const a=document.createElement("a");
        a.href="/next/";a.hreflang="hr";a.textContent=hr?"NEXT – Za djecu, mlade i roditelje":"NEXT – for children, teens and parents (Croatian)";
        row.append(a);
        const tagline=footer.querySelector(".footer-tagline");
        if(tagline)tagline.after(row);else footer.append(row);
    }

    const actions=document.querySelector(".site-header .header-actions");
    if(actions){
        const matches=Array.from(actions.querySelectorAll("a[href]")).filter(a=>keyOf(a)==="about");
        if(matches.length){
            apply(matches[0],aboutItem);
            matches.slice(1).forEach(a=>a.remove());
        }else if(document.querySelector(".site-header .desktop-nav a[href$='journal.html']")){
            const a=apply(document.createElement("a"),aboutItem);
            a.className="header-behind-link";
            actions.prepend(a);
        }
    }
    const mobile=document.querySelector(".mobile-menu");if(mobile)mobile.style.overflowY="auto";
    const style=document.createElement("style");
    style.textContent="@media(min-width:769px){.site-header .desktop-nav{gap:clamp(8px,1.3vw,24px);flex-wrap:wrap}.site-header .desktop-nav a{white-space:nowrap}}";
    document.head.append(style);
})();

/* =========================
   MOBILE MENU
========================= */

const menuToggle =
    document.querySelector(".menu-toggle");

const mobileMenu =
    document.querySelector(".mobile-menu");

if (menuToggle && mobileMenu) {

    if (!mobileMenu.id) {
        mobileMenu.id = "move-try-mobile-menu";
    }
    menuToggle.setAttribute("aria-controls", mobileMenu.id);
    menuToggle.setAttribute("aria-expanded", "false");

    function closeMobileMenu(restoreFocus = false) {
        if (!mobileMenu.classList.contains("is-open")) return;
        mobileMenu.classList.remove("is-open");
        menuToggle.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        if (restoreFocus) menuToggle.focus();
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.toggle("is-open");
        menuToggle.classList.toggle("is-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        document.body.style.overflow = isOpen ? "hidden" : "";
        if (isOpen) {
            const firstLink = mobileMenu.querySelector("a, button");
            if (firstLink) firstLink.focus();
        }
    });

    mobileMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => closeMobileMenu());
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
            event.preventDefault();
            closeMobileMenu(true);
        }
    });

    document.addEventListener("click", event => {
        if (mobileMenu.classList.contains("is-open") &&
            !mobileMenu.contains(event.target) &&
            !menuToggle.contains(event.target)) {
            closeMobileMenu();
        }
    });
}


/* =========================
   WHERE TO TRY — LANGUAGE
========================= */

const whereToTryIsCroatian =
    document.documentElement.lang.toLowerCase() === "hr";


/* =========================
   WHERE TO TRY — TEXT
========================= */

const whereToTryText = {

    emptyCategory: {
        en: "Nothing here yet.",
        hr: "Ovdje još nema aktivnosti."
    },

    findWhereToTry: {
        en: "FIND WHERE TO TRY →",
        hr: "PRONAĐI GDJE PROBATI →"
    },

    noProviders: {
        en: "No places available yet.",
        hr: "Još nema dostupnih mjesta."
    },

    visitWebsite: {
        en: "VISIT WEBSITE →",
        hr: "POSJETI WEB STRANICU →"
    }

};


function getWhereToTryText(key) {

    return whereToTryIsCroatian
        ? whereToTryText[key].hr
        : whereToTryText[key].en;

}


/* =========================
   WHERE TO TRY — CATEGORIES
========================= */

const whereToTryActivities = {

    care: [
        {
            title: {
                en: "CHILD & ADOLESCENT PSYCHOTHERAPY",
                hr: "DJEČJA I ADOLESCENTSKA PSIHOTERAPIJA"
            },
            slug: "child-adolescent-psychotherapy"
        },
        {
            title: {
                en: "PSYCHOTHERAPY",
                hr: "PSIHOTERAPIJA"
            },
            slug: "psychotherapy"
        }
    ],

    create: [
        {
            title: {
                en: "CALLIGRAPHY",
                hr: "KALIGRAFIJA"
            },
            slug: "calligraphy"
        }
    ],

    move: [],

    learn: [],

    dare: []
};


/* =========================
   WHERE TO TRY — PROVIDERS
========================= */

const whereToTryProviders = {

    "child-adolescent-psychotherapy": [
        {
            name: "ORDINACIJA NIKOLINA ĐURIĆ",

            officialName:
                "Lumos | Nikolina Đurić, dječji i adolescentni psihoterapeut",

            city: "ZAGREB",
            area: "SESVETE",

            image: "",

            address: "Sesvetska cesta 3",
            postalCode: "10360 Sesvete",

            description: {
                en: "Private psychotherapy practice offering individual therapeutic work with children and adolescents.",
                hr: "Privatna psihoterapijska praksa za individualni terapijski rad s djecom i adolescentima."
            },

            tags: {
                en: [
                    "INDIVIDUAL",
                    "IN PERSON"
                ],
                hr: [
                    "INDIVIDUALNO",
                    "UŽIVO"
                ]
            },

            website: "https://www.lumosfera.hr/"
        }
    ],

    psychotherapy: [],

    calligraphy: []
};


/* =========================
   WHERE TO TRY — HELPERS
========================= */

function getActivityTitle(activity) {

    if (!activity || !activity.title) {
        return "";
    }

    return whereToTryIsCroatian
        ? activity.title.hr
        : activity.title.en;

}


function getProviderDescription(provider) {

    if (!provider || !provider.description) {
        return "";
    }

    return whereToTryIsCroatian
        ? provider.description.hr
        : provider.description.en;

}


function getProviderTags(provider) {

    if (!provider || !provider.tags) {
        return [];
    }

    return whereToTryIsCroatian
        ? provider.tags.hr
        : provider.tags.en;

}


/* =========================
   WHERE TO TRY — ELEMENTS
========================= */

const categoryButtons =
    document.querySelectorAll(".where-category");

const categoryResults =
    document.getElementById("category-results");

const selectedCategory =
    document.getElementById("selected-category");

const activityGrid =
    document.getElementById("where-activity-grid");

const providerResults =
    document.getElementById("provider-results");

const providerActivityTitle =
    document.getElementById("provider-activity-title");

const providerList =
    document.getElementById("where-provider-list");

const providerBack =
    document.getElementById("provider-back");


/* =========================
   WHERE TO TRY — CATEGORY CLICK
========================= */

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        const category =
            button.dataset.category;

        const activities =
            whereToTryActivities[category] || [];


        /* ACTIVE CATEGORY */

        categoryButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");


        /* HIDE PROVIDERS IF OPEN */

        if (providerResults) {
            providerResults.hidden = true;
        }


        /* SHOW RESULTS */

        if (!categoryResults || !selectedCategory || !activityGrid) {
            return;
        }

        categoryResults.hidden = false;

        selectedCategory.textContent =
            category.toUpperCase();

        activityGrid.innerHTML = "";


        /* EMPTY CATEGORY */

        if (activities.length === 0) {

            activityGrid.innerHTML = `
                <p class="where-empty-category">
                    ${getWhereToTryText("emptyCategory")}
                </p>
            `;

            return;
        }


        /* CREATE ACTIVITY CARDS */

        activities.forEach(activity => {

            const card =
                document.createElement("a");

            card.className =
                "where-activity-card";

            card.href = "#";

            card.addEventListener("click", event => {

                event.preventDefault();

                showProviders(activity);

            });

            card.innerHTML = `
                <h3>
                    ${getActivityTitle(activity)}
                </h3>

                <span class="where-activity-card-action">
                    ${getWhereToTryText("findWhereToTry")}
                </span>
            `;

            activityGrid.appendChild(card);

        });

    });

});


/* =========================
   WHERE TO TRY — SHOW PROVIDERS
========================= */

function showProviders(activity) {

    if (
        !providerResults ||
        !providerActivityTitle ||
        !providerList
    ) {
        return;
    }

    const providers =
        whereToTryProviders[activity.slug] || [];

    if (categoryResults) {
        categoryResults.hidden = true;
    }

    providerResults.hidden = false;

    providerActivityTitle.textContent =
        getActivityTitle(activity);

    providerList.innerHTML = "";


    /* NO PROVIDERS */

    if (providers.length === 0) {

        providerList.innerHTML = `
            <p class="where-empty-category">
                ${getWhereToTryText("noProviders")}
            </p>
        `;

        return;
    }


    /* PROVIDER CARDS */

    providers.forEach(provider => {

        const card =
            document.createElement("article");

        card.className =
            "where-provider-card";

        const location =
            [provider.city, provider.area]
                .filter(Boolean)
                .join(" · ");

        const address =
            [provider.address, provider.postalCode]
                .filter(Boolean)
                .join("<br>");

        const tags =
            getProviderTags(provider)
                .map(
                    tag => `<span>${tag}</span>`
                )
                .join("");

        const visual = provider.image
            ? `
                <img
                    src="${provider.image}"
                    alt="${provider.name}"
                    class="where-provider-image"
                >
            `
            : `
                <div class="where-provider-placeholder">
                    <span>M&amp;T</span>
                </div>
            `;

        card.innerHTML = `

            <div class="where-provider-visual">
                ${visual}
            </div>

            <div class="where-provider-content">

                <p class="where-provider-location">
                    ${location}
                </p>

                <h3>
                    ${provider.name}
                </h3>

                <p class="where-provider-address">
                    ${address}
                </p>

                <p class="where-provider-description">
                    ${getProviderDescription(provider)}
                </p>

                <div class="where-provider-tags">
                    ${tags}
                </div>

                <a
                    href="${provider.website}"
                    class="where-provider-link"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    ${getWhereToTryText("visitWebsite")}
                </a>

            </div>
        `;

        providerList.appendChild(card);

    });

}


/* =========================
   WHERE TO TRY — BACK TO ACTIVITIES
========================= */

if (providerBack) {

    providerBack.addEventListener("click", () => {

        providerResults.hidden = true;

        if (categoryResults) {
            categoryResults.hidden = false;
        }

    });

}

/* ==========================================
   LANGUAGE REDIRECT — HOME PAGES ONLY
   Saved manual choice takes precedence over browser language.
   Other pages, /app/ and /editor/ are not redirected here.
========================================== */
(function redirectHomeToPreferredLanguage() {
    const path = window.location.pathname;
    if (path !== '/' && path !== '/index.html' &&
        path !== '/hr/' && path !== '/hr/index.html') {
        return;
    }

    const preferred = getPreferredLanguage();
    const target = preferred === 'hr' ? '/hr/' : '/';
    const onCroatianHome = path === '/hr/' || path === '/hr/index.html';

    if (preferred === 'hr' && !onCroatianHome) {
        window.location.replace(target + window.location.search + window.location.hash);
    }
})();
