/* MOVE&TRY editorial intake. Public writes stay disabled until release. */
(() => {
  "use strict";
  const EXPERIENCE_LIVE = false;
  const URL = "https://pdyngeaykfpybeafjtpw.supabase.co/rest/v1/experience_submissions";
  const KEY = "sb_publishable_liv_WfA9YbjizQvpOrB68w_mkVgR_WK";
  const form = document.getElementById("experience-submission-form");
  if (!form) return;
  const hr = document.documentElement.lang === "hr";
  const t = (a,b) => hr ? a : b;
  const fields = document.getElementById("experience-fields");
  const button = form.querySelector(".share-submit");
  const status = document.getElementById("experience-form-status");
  const label = button.textContent;
  let busy = false;
  const preview = t("Razvojni pregled – obrazac još ne šalje podatke. Koristi samo izmišljene podatke.","Development preview – no data is sent. Use fictional data only.");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    const data = new FormData(form);
    const value = k => String(data.get(k) || "").trim();
    const length = x => [...x].length;
    const activity = value("activity"), experience = value("experience");
    const verdict = value("verdict"), display_name = value("display_name"), contact_email = value("contact_email");
    const adult_confirmed = data.has("adult_confirmed");
    if (length(activity) < 2 || length(activity) > 100 || length(experience) < 10 || length(experience) > 2500 || length(display_name) > 80 || length(contact_email) > 254 || (contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact_email)) || (verdict && !["loved","unsure","hated"].includes(verdict)) || !adult_confirmed) {
      status.textContent = t("Provjeri unesena polja i potvrdi dob.","Check your entries and confirm your age.");
      return;
    }
    if (!EXPERIENCE_LIVE) {
      status.textContent = t("Probni unos je valjan. Podaci nisu poslani ni spremljeni.","Test input is valid. Nothing has been sent or saved.");
      return;
    }
    const payload = { source: hr ? "share_experience_hr" : "share_experience_en", activity, experience, verdict: verdict || null, display_name: display_name || null, contact_email: contact_email || null, adult_confirmed };
    busy = true;
    fields.disabled = true;
    button.textContent = t("ŠALJEM...","SENDING...");
    status.textContent = "";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(URL, {method:"POST", headers:{apikey:KEY,"Content-Type":"application/json","Prefer":"return=minimal"}, body:JSON.stringify(payload), signal:controller.signal});
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      status.textContent = t("Hvala ti! Tvoje je iskustvo poslano na pregled.","Thank you! Your experience has been submitted for review.");
    } catch (error) {
      status.textContent = t("Nismo mogli potvrditi slanje. Tvoj je unos sačuvan u obrascu. Ako se veza prekinula, moguće je da smo već primili iskustvo.","We could not confirm submission. Your input is still in the form. If the connection was interrupted, your submission may already have arrived.");
    } finally {
      clearTimeout(timeout);
      busy = false;
      fields.disabled = false;
      button.textContent = label;
    }
  });
  status.textContent = EXPERIENCE_LIVE ? "" : preview;
  fields.disabled = false;
})();
