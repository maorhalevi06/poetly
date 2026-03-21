// 1. יצירת אלמנט הסקריפט (נשאר אותו דבר)
var script = document.createElement('script');
script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
script.async = true;
document.head.appendChild(script);

// 2. פונקציה שתרוץ רק כשהסקריפט סיים להיטען
script.onload = function () {
    console.log("🚀 הספרייה נחתה בדפדפן!");

    var checkExist = setInterval(function () {
        if (window.supabase) {
            console.log("💎 Supabase זוהה בזיכרון!");
            clearInterval(checkExist);

            try {
                window.supabaseClient = window.supabase.createClient(
                    'https://kngvlwigyuoafypforns.supabase.co',
                    'sb_publishable_1DMiJ_U0WKICu413HAU7rg_NxSb3X_q'
                );
                console.log("✅ ה-Client מחובר ומוכן לעבודה!");

                // --- הוסף את השורות הבאות כאן! ---

                // מאזין לשינויי מצב התחברות
                window.supabaseClient.auth.onAuthStateChange((event, session) => {
                    console.log("שינוי במצב התחברות:", event, session);

                    // אם המשתמש התחבר עכשיו או שהסשן זוהה בטעינה ראשונה
                    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
                        if (session) {
                            console.log("מבצע סנכרון נתונים מהענן...");
                            syncPoemsFromServer(); // קריאה לפונקציית המשיכה
                        }
                    }
                });
                // בדיקת סשן ראשונית מיד עם היצירה
                checkInitialSession();

            } catch (e) {
                console.error("❌ שגיאה ביצירת הלקוח:", e);
            }
        }
    }, 100);
};

// פונקציה עזר לבדיקת סשן (במקום ה-DOMContentLoaded שהיה בחוץ)
async function checkInitialSession() {
    if (window.supabaseClient) {
        const { data: { session }, error } = await window.supabaseClient.auth.getSession();
        if (session) {
            console.log("משתמש מחובר:", session.user.email);
        } else {
            console.log("אין משתמש מחובר כרגע");
        }
    }
}
// --- 1. הרשמה למערכת ---
// --- 1. הרשמה (מתבססת על השדות בדף הנחיתה/פרופיל) ---
// --- פונקציה להחלפה בין מסך התחברות למסך הרשמה ---
window.toggleAuthView = function(view) {
    const loginView = document.getElementById('loginView');
    const signupView = document.getElementById('signupView');
    const errorLanding = document.getElementById('authErrorLanding');
    const errorReg = document.getElementById('regError');
    
    // איפוס שגיאות במעבר
    if(errorLanding) errorLanding.innerText = "";
    if(errorReg) errorReg.innerText = "";

    if (view === 'signup') {
        loginView.style.display = 'none';
        signupView.style.display = 'block';
    } else {
        signupView.style.display = 'none';
        loginView.style.display = 'block';
    }
};

// --- הרשמה מקצועית (שולחת נתונים ל-Supabase שיוצרים פרופיל אוטומטית) ---
// --- פונקציה 1: מעבר בין שלבי ההרשמה (חובה למבנה החדש) ---
window.nextStep = function(step) {
    const errorEl = document.getElementById('regError');
    if(errorEl) errorEl.innerText = "";

    const currentStep = document.querySelector('.wizard-step[style*="display: block"]') || document.getElementById('regStep1');
    const targetStep = document.getElementById('regStep' + step);

    if (step === 2) {
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        if(!email || !password) {
            if(errorEl) errorEl.innerText = "נא להזין אימייל וסיסמה";
            return;
        }
    }

    if (targetStep) {
        if (currentStep && currentStep !== targetStep) {
            currentStep.classList.add('animate-out');
            
            setTimeout(() => {
                currentStep.style.display = 'none';
                currentStep.classList.remove('animate-out');
                
                targetStep.style.display = 'block';
                targetStep.classList.add('animate-in');
                
                setTimeout(() => {
                    targetStep.classList.remove('animate-in');
                }, 500);

                updateProgressDots(step);

                // === הנה השינוי היחיד והחשוב! ===
                if (step === 3) {
                    celebrateSuccess(); // מפעיל את הקונפטי הסגול/כחול V.I.P
                }

            }, 300);
        } else {
            targetStep.style.display = 'block';
            updateProgressDots(step);
            
            // גם כאן למקרה חירום בלי אנימציה
            if (step === 3) celebrateSuccess();
        }
    }
};

// פונקציית עזר לעדכון הנקודות והכפתורים
function updateProgressDots(step) {
    const dot1 = document.getElementById('dot1');
    const dot2 = document.getElementById('dot2');
    const dot3 = document.getElementById('dot3');
    
    if(dot1) dot1.style.background = step >= 1 ? '#1e3799' : '#eee';
    if(dot2) dot2.style.background = step >= 2 ? '#1e3799' : '#eee';
    if(dot3) dot3.style.background = step >= 3 ? '#20bf6b' : '#eee';

    const backToLogin = document.getElementById('backToLoginContainer');
    if (backToLogin) backToLogin.style.display = (step === 3) ? 'none' : 'block';
}

// --- פונקציה 2: יצירת החשבון המקצועית בסוף שלב 2 (מחליפה את הקוד שלך!) ---
window.executeProfessionalSignUp = async function () {
    const name = document.getElementById('regFullName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const errorEl = document.getElementById('regError');
    const btn = document.getElementById('signupBtn');

    if (!name) {
        if(errorEl) errorEl.innerText = "איך נקרא לך? נא להזין שם או כינוי.";
        return;
    }

    btn.innerText = "יוצר חשבון...";
    btn.disabled = true;

    // הרשמה ל-Supabase כולל שם שיכנס לטבלת Profiles
    const { data, error } = await window.supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: { full_name: name }
        }
    });

    if (error) {
        if(errorEl) errorEl.innerText = "שגיאה: " + error.message;
        btn.innerText = "צור חשבון ✨";
        btn.disabled = false;
    } else {
        // הצלחה! מריצים את המעבר לשלב 3 המרשים
        nextStep(3);
        // טוען את הפרופיל ברקע כדי שהשם יתעדכן כבר עכשיו
        loadUserProfile();
    }
};
window.checkPasswordStrength = function(password, barId = 'passwordStrengthBar', textId = 'passwordStrengthText', btnId = 'nextBtnStep1') {
    const bar = document.getElementById(barId);
    const text = document.getElementById(textId);
    const nextBtn = document.getElementById(btnId); 
    
    if (!password) {
        if (bar) bar.style.width = '0%';
        if (text) text.innerText = '';
        if (nextBtn) {
            nextBtn.disabled = true;
            nextBtn.style.opacity = "0.5";
            nextBtn.style.cursor = "not-allowed";
        }
        return;
    }

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const len = password.length;
    const typesCount = [hasUpper, hasLower, hasNumber].filter(Boolean).length;

    let strengthLabel = "";
    let color = "";
    let width = "";
    let canProceed = false;

    // הלוגיקה המדויקת שלך
    if (len >= 1 && len <= 5) {
        strengthLabel = "חלשה מאוד";
        color = "#eb4d4b";
        width = "20%";
    } 
    else if (len >= 6 && typesCount === 1) {
        strengthLabel = "חלשה";
        color = "#ff793f";
        width = "40%";
    }
    else if ((len === 6 || len === 7) && typesCount === 2) {
        strengthLabel = "בינונית";
        color = "#f1c40f";
        width = "60%";
        canProceed = true;
    }
    else if (((len === 6 || len === 7) && typesCount === 3) || (len >= 8 && typesCount === 2)) {
        strengthLabel = "חזקה";
        color = "#2ecc71";
        width = "80%";
        canProceed = true;
    }
    else if (len >= 8 && typesCount === 3) {
        strengthLabel = "חזקה מאוד";
        color = "#218c74";
        width = "100%";
        canProceed = true;
    }

    if (bar) {
        bar.style.width = width;
        bar.style.background = color;
    }
    if (text) {
        text.innerText = strengthLabel;
        text.style.color = color;
    }

    if (nextBtn) {
        nextBtn.disabled = !canProceed;
        nextBtn.style.opacity = canProceed ? "1" : "0.5";
        nextBtn.style.cursor = canProceed ? "pointer" : "not-allowed";
    }
};

// --- 2. התחברות (פונקציה אחת חכמה לשני הדפים) ---
window.handleLandingLogin = async function () {
    const emailEl = document.getElementById('landingEmail') || document.getElementById('loginEmail');
    const passEl = document.getElementById('landingPassword') || document.getElementById('loginPassword');
    const errorEl = document.getElementById('authErrorLanding') || document.getElementById('authError');

    if (!emailEl?.value || !passEl?.value) {
        if(errorEl) errorEl.innerText = "נא להזין אימייל וסיסמה";
        return;
    }

    const { data, error } = await window.supabaseClient.auth.signInWithPassword({
        email: emailEl.value,
        password: passEl.value
    });

    if (error) {
        if(errorEl) errorEl.innerText = "אימייל או סיסמה שגויים";
    } else {
        // התחלת האנימציה היוקרתית
        const landing = document.getElementById('landingPage');
        if (landing) {
            landing.style.transition = "all 0.8s cubic-bezier(0.4, 0, 0.2, 1)";
            landing.style.opacity = "0";
            landing.style.transform = "scale(1.05)";
            
            setTimeout(() => {
                showToast("התחברת בהצלחה!");
                filterBy('home');
                loadUserProfile(); // טוען את השם שלך מיד
                landing.style.display = 'none'; // מעלים לגמרי
            }, 800);
        } else {
            // גיבוי למקרה שהאלמנט לא נמצא
            filterBy('home');
            loadUserProfile();
        }
    }
};

// --- 3. התחברות עם גוגל (מאוחדת) ---
window.signInWithGoogle = async function () {
    const isAndroidAPK = window.location.href.includes('file:///');
    const webRedirect = window.location.origin + window.location.pathname;
    const androidRedirect = 'io.supabase.poetly://login-callback';

    const finalRedirectUrl = isAndroidAPK ? androidRedirect : webRedirect;

    const { data, error } = await window.supabaseClient.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: finalRedirectUrl,
            queryParams: { prompt: 'select_account' }
        }
    });

    if (error) showToast("שגיאה בהתחברות לגוגל: " + error.message);
};

// --- 4. התנתקות ---
window.logoutUser = async function() {
    await window.supabaseClient.auth.signOut();
    window.location.reload(); 
};

// --- 5. ניהול מצב המשתמש בעליית הדף (סינכרון) ---
window.addEventListener('DOMContentLoaded', async () => {
    if (window.supabaseClient) {
        const { data: { session } } = await window.supabaseClient.auth.getSession();

        if (session) {
            console.log("משתמש מחובר:", session.user.email);
            // אם המשתמש מחובר, מדלגים ישר לדף הבית
            filterBy('home');
        } else {
            console.log("אין משתמש מחובר");
            // אם לא מחובר, וודא שדף הנחיתה מוצג (או השאר אותו כפי שהוא ב-CSS)
        }
    }
});
window.updateProfilePage = async function() {
    const loginPage = document.getElementById('loginPage');
    if (!loginPage || !window.supabaseClient) return;

    // 1. הגנה מוחלטת על ה-HTML המקורי שלך:
    // עוטף את כל ההגדרות, העיצובים והכפתורים שלך בתוך דיב אחד כדי שלא יימחקו לעולם
    if (!document.getElementById('poetly-logged-in-view')) {
        const loggedInWrapper = document.createElement('div');
        loggedInWrapper.id = 'poetly-logged-in-view';
        // מכניס את כל התוכן שלך פנימה בצורה בטוחה
        while (loginPage.firstChild) {
            loggedInWrapper.appendChild(loginPage.firstChild);
        }
        loginPage.appendChild(loggedInWrapper);
    }

    // 2. יצירת מסך ה"אורח" הנקי (נוסף רק אם הוא לא קיים)
    if (!document.getElementById('poetly-guest-view')) {
        const guestWrapper = document.createElement('div');
        guestWrapper.id = 'poetly-guest-view';
        guestWrapper.innerHTML = `
            <div style="padding: 40px 20px; text-align: center; animation: fadeIn 0.5s ease;">
                <div style="width: 90px; height: 90px; background: #f1f2f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-size: 45px; color: #b2bec3; border: 2px dashed #1e3799;">
                    👤
                </div>
                <h2 style="color: #1e3799; margin-bottom: 10px;">מצב אורח</h2>
                <p style="color: #636e72; margin-bottom: 35px; line-height: 1.6;">התחבר עכשיו כדי לגבות את השירים, לשנות ערכות נושא ולערוך את הפרופיל שלך.</p>
                
                <button onclick="goToAuth('login')" style="background: #1e3799; color: white; border: none; padding: 15px; border-radius: 30px; width: 100%; font-weight: bold; font-size: 16px; cursor: pointer; margin-bottom: 15px; box-shadow: 0 4px 12px rgba(30, 55, 153, 0.2);">
                    התחברות לחשבון
                </button>
                
                <button onclick="goToAuth('signup')" style="background: white; color: #1e3799; border: 2px solid #1e3799; padding: 13px; border-radius: 30px; width: 100%; font-weight: bold; font-size: 16px; cursor: pointer; margin-bottom: 20px;">
                    יצירת חשבון חדש
                </button>

                <div style="margin: 20px 0; display: flex; align-items: center; gap: 10px;">
                    <div style="flex: 1; height: 1px; background: #eee;"></div>
                    <span style="color: #b2bec3; font-size: 12px;">או</span>
                    <div style="flex: 1; height: 1px; background: #eee;"></div>
                </div>

                <button onclick="signInWithGoogle()" style="background: white; border: 1px solid #ddd; padding: 12px; border-radius: 12px; width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer;">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" width="18">
                    המשך עם Google
                </button>
            </div>
        `;
        loginPage.appendChild(guestWrapper);
    }

    const loggedInView = document.getElementById('poetly-logged-in-view');
    const guestView = document.getElementById('poetly-guest-view');

    try {
        const { data: { session } } = await window.supabaseClient.auth.getSession();
        
        if (session) {
            // === מצב מחובר ===
            // מחזיר את כל הממשק המקורי שלך בדיוק כמו שהוא!
            loggedInView.style.display = 'block';
            guestView.style.display = 'none';

            const user = session.user;
            
            // עדכון האלמנטים הנקודתיים (תמונה, שם, מייל) בתוך הקוד שלך
            const avatarContainer = document.querySelector('#profileImageContainer div');
            const nameDisplay = document.getElementById('userDisplayName');
            const emailDisplay = document.querySelector('p[style*="color: #ced6e0"]');

            if (emailDisplay) emailDisplay.innerText = user.email;

            const { data: profile } = await window.supabaseClient
                .from('profiles')
                .select('full_name, avatar_url')
                .eq('id', user.id)
                .single();

            if (profile) {
                if (nameDisplay) nameDisplay.innerText = profile.full_name || user.email.split('@')[0];
                if (avatarContainer && profile.avatar_url) {
                    if (profile.avatar_url.includes('http')) {
                        avatarContainer.innerHTML = `<img src="${profile.avatar_url}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
                    } else {
                        avatarContainer.innerHTML = ""; 
                        avatarContainer.innerText = profile.avatar_url;
                    }
                }
            }
        } else {
            // === מצב אורח ===
            // מסתיר את כל החלון של המחובר, ומציג רק את תפריט האורח הנקי
            loggedInView.style.display = 'none';
            guestView.style.display = 'block';
        }
    } catch (err) {
        console.error("שגיאה בעדכון הפרופיל:", err.message);
    }
};
window.goToAuth = function(view) {
    const landingPage = document.getElementById('landingPage');
    if (landingPage) {
        // --- התיקון הקריטי ---
        // משתמשים ב-flex במקום block כדי לשמור על המרכוז
        landingPage.style.display = 'flex';
        landingPage.style.flexDirection = 'column'; // שומר על הלוגו מעל הטופס
        landingPage.style.alignItems = 'center'; // ממרכז הכל לאמצע המסך בדיוק
        // ---------------------
        
        landingPage.style.width = '100%';
        landingPage.style.opacity = '1';
        landingPage.style.transform = 'scale(1)';
    }

    const loginPage = document.getElementById('loginPage');
    if (loginPage) {
        loginPage.style.display = 'none';
    }

    if (typeof window.toggleAuthView === 'function') {
        window.toggleAuthView(view);
    }
    
    // מוודא שהמסך קופץ למעלה ולא נתקע באמצע הגלילה
    window.scrollTo(0, 0);
};

// פונקציה להצגה/הסתרת סיסמה והחלפת אייקון
window.togglePasswordVisibility = function(inputId, iconId) {
    const passInput = document.getElementById(inputId);
    const iconSpan = document.getElementById(iconId);
    
    if (!passInput || !iconSpan) return;

    if (passInput.type === "password") {
        passInput.type = "text";
        iconSpan.innerText = "🙊"; 
        iconSpan.style.color = "#1e3799"; 
    } else {
        passInput.type = "password";
        iconSpan.innerText = "🙈"; 
        iconSpan.style.color = "#a5b1c2"; 
    }
};

async function confirmDeleteNote(localId, title) {
    // 1. קריאה למודאל האישור המעוצב שלנו
    window.askConfirm(`האם אתה בטוח שברצונך למחוק את "${title}"?`, async () => {
        
        try {
            // 2. מחיקה מהענן (Supabase)
            if (window.supabaseClient) {
                const { data: { user } } = await window.supabaseClient.auth.getUser();

                if (user) {
                    console.log(`מנסה למחוק מהענן את השיר: ${title}`);
                    const { error } = await window.supabaseClient
                        .from('poems')
                        .delete()
                        .eq('user_id', user.id)
                        .eq('title', title);

                    if (error) {
                        console.error("שגיאה במחיקה מהענן:", error.message);
                    } else {
                        console.log("נמחק מהענן בהצלחה ✅");
                    }
                }
            }

            // 3. מחיקה מהזיכרון המקומי
            if (typeof notes !== 'undefined') {
                notes = notes.filter(n => n.id !== localId);
                localStorage.setItem('poetly_notes', JSON.stringify(notes));
            }

            // 4. עדכון התצוגה
            if (typeof renderNotes === 'function') {
                renderNotes();
            } else if (typeof renderList === 'function') {
                renderList();
            }

            // 5. וידוא שהתפריט נשאר סגור
            if (typeof closeMenu === 'function') {
                closeMenu();
            }

            // 6. הודעה סופית יפה למשתמש
            showToast(`השיר "${title}" נמחק בהצלחה 🗑️`);
            console.log("השיר נמחק מהמכשיר ✅");

        } catch (err) {
            console.error("קריסה בתהליך המחיקה:", err);
            showToast("קרתה שגיאה במחיקה", "error");
        }
    });
}

async function syncPoemsFromServer() {
    try {
        if (!window.supabaseClient) return;

        const { data: { user } } = await window.supabaseClient.auth.getUser();
        if (!user) return;

        console.log("מסתנכרן עם הענן...");

        // משיכת כל השירים מהטבלה
        const { data: cloudPoems, error } = await window.supabaseClient
            .from('poems')
            .select('*')
            .eq('user_id', user.id);

        if (error) throw error;

        if (cloudPoems) {
            // הפיכת הנתונים מהענן לפורמט של האפליקציה
            const formattedPoems = cloudPoems.map(p => {
                let cleanDate = "תאריך לא ידוע";
                if (p.created_at) {
                    // לוקח רק את התאריך ללא השעה
                    cleanDate = p.created_at.split('T')[0].split(' ')[0];
                }

                return {
                    id: p.id,
                    title: p.title,
                    content: p.content,
                    category: p.category || 'שונות',
                    sub: p.sub_category || 'all',
                    date: cleanDate,
                    fav: false,
                    archived: false
                };
            });

            // --- הפתרון לכפילויות: דריסת המערך המקומי בנתונים מהענן ---
            notes = formattedPoems;

            // מיון: שהשירים החדשים ביותר יהיו למעלה
            notes.sort((a, b) => b.id - a.id);

            // עדכון ה-LocalStorage בנתונים הנקיים
            localStorage.setItem('poetly_notes', JSON.stringify(notes));

            // רענון התצוגה
            if (typeof renderNotes === 'function') renderNotes();
            if (typeof renderList === 'function') renderList();

            console.log(`סונכרנו ${cloudPoems.length} שירים מהענן ללא כפילויות ✅`);
        }
    } catch (err) {
        console.error("שגיאה בסנכרון:", err.message);
    }
}
function viewNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    document.getElementById('viewTitle').innerText = note.title;
    document.getElementById('viewContent').innerText = note.content;

    document.getElementById('viewModal').style.display = 'flex';
}

// פונקציה לסגירה בלחיצה בחוץ
function closeViewModal(event) {
    if (event.target.id === 'viewModal') {
        document.getElementById('viewModal').style.display = 'none';
    }
}
window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    
    // הגדרת צבעים לפי סוג ההודעה
    const bgColor = type === 'success' ? '#20bf6b' : '#eb4d4b';
    
    toast.style.cssText = `
        background: ${bgColor};
        color: white;
        padding: 12px 25px;
        border-radius: 50px;
        font-family: 'Assistant', sans-serif;
        font-weight: bold;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.4s ease;
        pointer-events: auto;
        direction: rtl;
        white-space: nowrap;
    `;
    
    toast.innerText = message;
    container.appendChild(toast);

    // אנימציית כניסה
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 100);

    // אנימציית יציאה ומחיקה
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
};
window.askConfirm = function(message, onConfirm) {
    const modal = document.getElementById('custom-confirm');
    const textEl = document.getElementById('confirm-text');
    const yesBtn = document.getElementById('confirm-yes');
    const noBtn = document.getElementById('confirm-no');

    textEl.innerText = message;
    modal.style.display = 'flex';

    // פונקציה לסגירת המודאל
    const close = () => { modal.style.display = 'none'; };

    yesBtn.onclick = () => {
        close();
        onConfirm(); // מריץ את הפונקציה של המחיקה
    };

    noBtn.onclick = close;
};
// פונקציה שבודקת את הגלילה ומציגה/מחביאה את הכפתור
window.onscroll = function() {
    const btn = document.getElementById('backToTop');
    if (btn) {
        // מציג את הכפתור רק אחרי שגוללים 300 פיקסלים למטה
        if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
            btn.style.display = "flex";
        } else {
            btn.style.display = "none";
        }
    }
};

// פונקציה שמבצעת גלילה חלקה למעלה
window.scrollToTop = function() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth' // גלילה חלקה ולא קפיצה מגעילה
    });
};
// דגל גלובלי למניעת התנגשויות
let focusModeActive = false;

// --- פונקציות מחברת הספירלה - גרסה 4.0 (חסינה סופית) ---

// --- 1. מודאל אלגנטי ייעודי למחברת בלבד ---
window.showNotebookModal = function(title, message, confirmBtnText, cancelBtnText, onConfirm, onCancel) {
    let modalOverlay = document.getElementById('notebookModalOverlay');
    
    // אם המודאל לא קיים, ניצור אותו על המקום ב-JS (חוסך לך לגעת ב-HTML)
    if (!modalOverlay) {
        modalOverlay = document.createElement('div');
        modalOverlay.id = 'notebookModalOverlay';
        modalOverlay.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 50000; align-items: center; justify-content: center; backdrop-filter: blur(2px);';
        modalOverlay.innerHTML = `
            <div style="background: white; padding: 25px; border-radius: 16px; width: 80%; max-width: 320px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.2); font-family: 'Assistant', sans-serif; direction: rtl;">
                <h3 id="nbModalTitle" style="margin-top: 0; color: #1e3799; font-size: 20px; font-weight: bold;">כותרת</h3>
                <p id="nbModalText" style="color: #4b6584; font-size: 16px; margin-bottom: 25px; line-height: 1.4;">טקסט</p>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button id="nbModalCancel" style="flex: 1; padding: 10px; border: none; background: #f1f2f6; color: #4b6584; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: 'Assistant', sans-serif;">ביטול</button>
                    <button id="nbModalConfirm" style="flex: 1; padding: 10px; border: none; background: #1e3799; color: white; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: 'Assistant', sans-serif;">אישור</button>
                </div>
            </div>
        `;
        document.body.appendChild(modalOverlay);
    }

    // מעדכנים את הטקסטים
    document.getElementById('nbModalTitle').innerText = title;
    document.getElementById('nbModalText').innerText = message;
    const confirmBtn = document.getElementById('nbModalConfirm');
    const cancelBtn = document.getElementById('nbModalCancel');

    confirmBtn.innerText = confirmBtnText;
    cancelBtn.innerText = cancelBtnText;

    // מגדירים מה קורה בלחיצה
    confirmBtn.onclick = () => { modalOverlay.style.display = 'none'; if(onConfirm) onConfirm(); };
    cancelBtn.onclick = () => { modalOverlay.style.display = 'none'; if(onCancel) onCancel(); };

    // מציגים
    modalOverlay.style.display = 'flex';
};

// --- 2. הלוגיקה שעבדה לך פצצה + המודאל החדש ---

window.openPureFocusMode = function() {
    console.log("מנסה לפתוח מצב ריכוז...");
    const overlay = document.getElementById('pureFocusOverlay');
    const textarea = document.getElementById('focusTextarea');
    
    if (overlay && textarea) {
        overlay.style.display = 'flex';
        
        const savedDraft = localStorage.getItem('poetly_focus_draft');
        if (savedDraft && savedDraft.trim().length > 0) {
            
            // קוראים למודאל החדש והיפה!
            showNotebookModal(
                "שחזור טיוטה ✨", 
                "מצאתי שיר קודם שלא נשמר. לשחזר אותו למחברת?",
                "כן, שחזר", "לא, דף נקי",
                () => { // אישור
                    textarea.value = savedDraft;
                    textarea.focus();
                },
                () => { // ביטול
                    textarea.value = '';
                    localStorage.removeItem('poetly_focus_draft');
                    textarea.focus();
                }
            );
            
        } else {
            textarea.value = ''; 
            textarea.focus();
        }

        if(typeof showToast === 'function') showToast("מוזה במקסימום ✨");

        textarea.oninput = function() {
            localStorage.setItem('poetly_focus_draft', textarea.value);
        };

    } else {
        console.error("לא נמצא האלמנט");
    }
};

window.closePureFocusMode = function(event) {
    if (event) event.stopPropagation();
    const textarea = document.getElementById('focusTextarea');
    const overlay = document.getElementById('pureFocusOverlay');
    
    if (textarea && textarea.value.trim().length > 0) {
        // קוראים למודאל החדש והיפה!
        showNotebookModal(
            "יציאה", 
            "לצאת ממצב ריכוז? אל דאגה, השיר יישמר בטיוטה.",
            "יציאה", "הישאר",
            () => { // אישור יציאה
                overlay.style.display = 'none';
            },
            null // אין פעולה מיוחדת בהישארות, זה פשוט ייסגר
        );
    } else {
        if(overlay) overlay.style.display = 'none';
    }
};

window.transferFocusTextToNewNote = function(event) {
    if (event) event.stopPropagation();
    const focusTextarea = document.getElementById('focusTextarea');
    const overlay = document.getElementById('pureFocusOverlay');
    
    if (!focusTextarea) return;
    const text = focusTextarea.value.trim();

    if (!text) {
        if(typeof showToast === 'function') showToast("הדף ריק...", "error");
        return;
    }

    if(overlay) overlay.style.display = 'none';

    if (typeof openNewNote === 'function') {
        openNewNote();
    } else {
        showToast("שגיאה: פונקציית openNewNote לא קיימת", "error");
        return;
    }

    let attempts = 0;
    const injectionInterval = setInterval(() => {
        attempts++;
        
        const allTextAreas = Array.from(document.querySelectorAll('textarea'));
        const target = allTextAreas.find(ta => 
            ta.id !== 'focusTextarea' && 
            ta.offsetParent !== null && 
            (ta.placeholder.includes('מילים') || ta.scrollHeight > 100)
        );

        if (target) {
            target.value = text;
            target.dispatchEvent(new Event('input', { bubbles: true }));
            target.dispatchEvent(new Event('change', { bubbles: true }));
            target.focus();
            
            localStorage.removeItem('poetly_focus_draft');

            clearInterval(injectionInterval);
            if(typeof showToast === 'function') showToast("השיר הועבר בהצלחה! ✨📜");
        }

        if (attempts >= 15) {
            clearInterval(injectionInterval);
            navigator.clipboard.writeText(text);
            showToast("לא נמצאה תיבה, השיר הועתק ללוח", "error");
        }
    }, 250);
};
window.setNotebookFont = function(style) {
    const textarea = document.getElementById('focusTextarea');
    const btnRound = document.getElementById('btnFontRound');
    const btnScribble = document.getElementById('btnFontScribble');
    
    if (!textarea) return;

    // איפוס קלאסים של כפתורים
    if(btnRound) btnRound.classList.remove('active');
    if(btnScribble) btnScribble.classList.remove('active');

    if (style === 'playpen') {
        // קוראים לשם המלא עם המילה Hebrew!
        textarea.style.fontFamily = "'Playpen Sans Hebrew', cursive";
        textarea.style.fontSize = "22px";
        textarea.style.fontWeight = "500"; // עכשיו אפשר לשחק עם העובי איך שבא לך
        if(btnRound) btnRound.classList.add('active');
    } else {
        textarea.style.fontFamily = "'Gveret Levin', cursive";
        textarea.style.fontSize = "26px";
        textarea.style.fontWeight = "400"; 
        if(btnScribble) btnScribble.classList.add('active');
    }
    
    localStorage.setItem('poetly_notebook_font', style);
};

// --- טעינה מהזיכרון ---
const savedFontFinal = localStorage.getItem('poetly_notebook_font') || 'playpen';
setTimeout(() => window.setNotebookFont(savedFontFinal), 100);
async function loadUserProfile() {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) return;

    // שליפת השם מטבלת profiles שבנינו ב-SQL
    const { data: profile, error } = await window.supabaseClient.from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

    if (profile && profile.full_name) {
        const welcomeEl = document.getElementById('welcomeUserName');
        if (welcomeEl) welcomeEl.innerText = profile.full_name;
        
        // נעדכן גם את הסטטוס בדף החשבון אם הוא פתוח
        const statusVal = document.getElementById('authStatusValue');
        if (statusVal) statusVal.innerText = "מחובר כ: " + profile.full_name;
    }
}
// --- פונקציות עזר למודאלים ---
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex'; // מציג את המודאל (Flex למרכוז)
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none'; // מעלים את המודאל
    }
}

// --- ניהול שינוי שם ---
window.triggerEditName = function() {
    // ממלא את האינפוט בשם הנוכחי
    const currentName = document.getElementById('displayFullName').innerText;
    document.getElementById('editNameInput').value = currentName;
    openModal('nameEditModal');
};

window.closeNameEditModal = function() {
    closeModal('nameEditModal');
};

window.saveNewName = async function() {
    const newName = document.getElementById('editNameInput').value;
    if (!newName || newName.trim() === "") {
        showToast("נא להזין שם תקין");
        return;
    }

    try {
        const { data: { user } } = await window.supabaseClient.auth.getUser();
        const { error } = await window.supabaseClient
            .from('profiles')
            .update({ full_name: newName })
            .eq('id', user.id);

        if (error) throw error;

        // עדכון ויזואלי מיידי
        document.getElementById('displayFullName').innerText = newName;
        const welcomeEl = document.getElementById('welcomeUserName');
        if (welcomeEl) welcomeEl.innerText = newName;
        
        showToast("השם עודכן בהצלחה! ✨");
        closeModal('nameEditModal');
    } catch (err) {
        showToast("שגיאה בעדכון השם");
    }
};

// --- ניהול מחיקת חשבון ---
// --- ניהול מחיקת חשבון סופי (כולל ניקוי נתונים) ---
window.askDeleteAccount = function() {
    // מנקה את האינפוט ומאפס עיצוב לפני הפתיחה
    const input = document.getElementById('deleteAccountInput');
    if (input) {
        input.value = "";
        input.style.border = "1px solid #ddd";
    }
    openModal('accountDeleteModal');
};

window.closeAccountDeleteModal = function() {
    closeModal('accountDeleteModal');
};

window.confirmAccountDelete = async function() {
    const validationInput = document.getElementById('deleteAccountInput');
    const validationText = validationInput.value.trim();
    
    // בדיקה קפדנית של המילה "אישור"
    if (validationText === "אישור") {
        try {
            showToast("מוחק את כל נתוני החשבון והשירים... 🗑️");

            // 1. קריאה לפונקציית ה-SQL שמוחקת את השירים (poems), הפרופיל והמשתמש
            const { error: deleteError } = await window.supabaseClient.rpc('delete_user_account');
            
            if (deleteError) {
                console.error("שגיאת שרת במחיקה:", deleteError);
                // בדיקה אם השגיאה נובעת מכך שהפונקציה לא קיימת ב-SQL Editor
                if (deleteError.message.includes("not found")) {
                    throw new Error("הפונקציה delete_user_account לא הוגדרה ב-Supabase SQL");
                }
                throw deleteError;
            }

            // 2. רק אם המחיקה בשרת הצליחה - מבצעים התנתקות מקומית
            const { error: signOutError } = await window.supabaseClient.auth.signOut();
            if (signOutError) console.error("Sign out error:", signOutError);
            
            showToast("החשבון וכל השירים נמחקו לצמיתות. להתראות! 👋");
            
            // 3. סגירת המודאל והחזרה לדף הבית
            closeModal('accountDeleteModal');
            
            setTimeout(() => {
                window.location.href = window.location.origin; 
            }, 2500);
            
        } catch (err) {
            console.error("Full Error Object:", err);
            showToast("שגיאה: " + (err.message || "תהליך המחיקה נכשל"));
        }
    } else {
        showToast("יש להקליד 'אישור' בדיוק כפי שכתוב.");
        // אפקט ויזואלי של שגיאה באינפוט
        validationInput.style.border = "2px solid #eb4d4b";
        validationInput.focus();
        setTimeout(() => {
            validationInput.style.border = "1px solid #ddd";
        }, 2000);
    }
};
window.updateStats = function() {
    if (typeof notes === 'undefined') return;

    const total = notes.length;
    const favorites = notes.filter(n => n.favorite).length;
    
    // חישוב מילים: עובר על כל השירים וסופר מילים בתוכן
    const totalWords = notes.reduce((sum, note) => {
        const words = (note.content || "").trim().split(/\s+/).filter(w => w.length > 0);
        return sum + words.length;
    }, 0);

    // עדכון ה-HTML (גם בדף הבית וגם אם נשים כאלו בדף החשבון)
    const elements = {
        'stat-total': total,
        'stat-fav': favorites,
        'stat-words': totalWords
    };

    for (const [id, value] of Object.entries(elements)) {
        const el = document.getElementById(id);
        if (el) el.innerText = value.toLocaleString(); // מוסיף פסיקים למספרים גדולים
    }
};
window.exportAllSongs = function() {
    // קורא לפונקציה הקיימת שלך שכבר עובדת מצוין!
    if (window.exportPoems) {
        window.exportPoems();
    } else {
        console.error("פונקציית exportPoems לא נמצאה");
    }
};
// פונקציות לשינוי סיסמה
window.triggerChangePassword = function() {
    // מנקה את השדות
    document.getElementById('newPasswordInput').value = "";
    document.getElementById('confirmPasswordInput').value = "";
    openModal('passwordChangeModal');
};

window.closePasswordModal = function() {
    closeModal('passwordChangeModal');
};

window.saveNewPassword = async function() {
    const newPassword = document.getElementById('newPasswordInput').value;
    const confirmPassword = document.getElementById('confirmPasswordInput').value;

    // בדיקת תקינות
    if (!newPassword || newPassword.length < 6) {
        showToast("הסיסמה חייבת להכיל לפחות 6 תווים");
        return;
    }
    if (newPassword !== confirmPassword) {
        showToast("הסיסמאות אינן תואמות");
        return;
    }

    try {
        const { error } = await window.supabaseClient.auth.updateUser({ password: newPassword });
        if (error) throw error;

        showToast("הסיסמה עודכנה בהצלחה! 🔐");
        closePasswordModal();
    } catch (err) {
        showToast("שגיאה בעדכון הסיסמה");
    }
};
window.changeTheme = function(themeName) {
    // 1. הסרת כל ערכות הנושא הקיימות מה-body
    document.body.classList.remove('theme-vintage', 'theme-vip-purple');
    
    // 2. הוספת הערכה החדשה (אם זו לא הקלאסית)
    if (themeName === 'vintage') {
        document.body.classList.add('theme-vintage');
    } else if (themeName === 'vip-purple') {
        document.body.classList.add('theme-vip-purple');
    }
    
    // 3. שמירה בזיכרון המקומי
    localStorage.setItem('poetly-theme', themeName);
    
    showToast(`ערכת נושא ${themeName} הופעלה ✨`);
};

// בונוס: טעינת הערכה שנשמרה כשהאפליקציה עולה
window.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('poetly-theme');
    if (savedTheme) {
        const select = document.getElementById('themeSelect');
        if (select) select.value = savedTheme;
        changeTheme(savedTheme);
    }
});
// פתיחת המודאל
window.triggerImageUpload = function() {
    openModal('profileImageModal');
};

// עדכון אווטאר מהיר (אמוג'י)
window.updateAvatar = async function(avatarData) {
    try {
        const { data: { user } } = await window.supabaseClient.auth.getUser();
        
        // 1. עדכון בבסיס הנתונים
        const { error } = await window.supabaseClient
            .from('profiles')
            .update({ avatar_url: avatarData })
            .eq('id', user.id);

        if (error) throw error;

        // 2. עדכון ויזואלי חכם בדף
        const container = document.querySelector('#profileImageContainer div');
        if (container) {
            // אם זה קישור לתמונה (מתחיל ב-http)
            if (avatarData.includes('http')) {
                container.innerHTML = `<img src="${avatarData}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
            } 
            // אם זה אמוג'י רגיל
            else {
                container.innerHTML = ""; // מנקה שאריות תמונה אם היו
                container.innerText = avatarData;
            }
        }
        
        showToast("האווטאר עודכן! ✨");
        closeModal('profileImageModal');
    } catch (err) {
        console.error(err);
        showToast("שגיאה בעדכון האווטאר");
    }
};

// העלאת תמונה מהגלריה
window.uploadImage = async function(input) {
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    try {
        showToast("מעלה תמונה...");
        const { data: { user } } = await window.supabaseClient.auth.getUser();

        // 1. העלאה ל-Supabase Storage (צריך ליצור Bucket שנקרא 'avatars' בלוח הבקרה)
        let { error: uploadError } = await window.supabaseClient.storage
            .from('avatars')
            .upload(filePath, file);

        if (uploadError) throw uploadError;

        // 2. קבלת כתובת ה-URL הציבורית
        const { data: { publicUrl } } = window.supabaseClient.storage
            .from('avatars')
            .getPublicUrl(filePath);

        // 3. עדכון ה-URL בפרופיל המשתמש
        await window.supabaseClient
            .from('profiles')
            .update({ avatar_url: publicUrl })
            .eq('id', user.id);

        // 4. עדכון ויזואלי - החלפת האמוג'י בתמונה
        const container = document.querySelector('#profileImageContainer div');
        container.innerHTML = `<img src="${publicUrl}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;

        showToast("התמונה עלתה בהצלחה! 📸");
        closeModal('profileImageModal');
    } catch (err) {
        console.error(err);
        showToast("שגיאה בהעלאת התמונה");
    }
};
// דוגמה קטנה לאיך להציג את התמונה/אמוג'י
function displayProfileImage(avatarUrl) {
    const container = document.querySelector('#profileImageContainer div');
    
    // אם הכתובת מתחילה ב-http, סימן שזו תמונה אמיתית
    if (avatarUrl && avatarUrl.startsWith('http')) {
        container.innerHTML = `<img src="${avatarUrl}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
    } 
    // אחרת, נתייחס לזה כאמוג'י או שנשים ברירת מחדל
    else {
        container.innerText = avatarUrl || "👤";
    }
}
window.logoutUser = async function() {
    try {
        showToast("מתנתק מהמערכת...");
        
        const { error } = await window.supabaseClient.auth.signOut();
        
        if (error) throw error;

        // ניקוי נתונים מקומיים אם יש (אופציונלי)
        localStorage.removeItem('supabase.auth.token'); 

        showToast("התנתקת בהצלחה. להתראות!");
        
        // רענון הדף מחזיר את המשתמש למצב "אורח" או לדף הכניסה
        setTimeout(() => {
            window.location.reload();
        }, 1500);

    } catch (err) {
        console.error("שגיאה בהתנתקות:", err.message);
        showToast("שגיאה בתהליך ההתנתקות");
    }
};
window.exportPoems = async function () {
    try {
        showToast("מכין גיבוי לשיתוף... ⏳");

        // 1. משיכת השירים מ-Supabase
        const { data: { session } } = await window.supabaseClient.auth.getSession();
        if (!session) {
            showToast("עליך להיות מחובר כדי לגבות");
            return;
        }

        const { data: poems, error } = await window.supabaseClient
            .from('poems')
            .select('title, content, created_at')
            .eq('user_id', session.user.id);

        if (error) throw error;
        if (!poems || poems.length === 0) {
            showToast("אין שירים לגיבוי");
            return;
        }

        // 2. בניית הטקסט של הגיבוי
        let exportText = `גיבוי שירים - Poetly\nתאריך: ${new Date().toLocaleString()}\n`;
        exportText += `---------------------------\n\n`;

        poems.forEach((p, index) => {
            exportText += `${index + 1}. ${p.title}\n`;
            exportText += `תאריך: ${new Date(p.created_at).toLocaleDateString('he-IL')}\n`;
            exportText += `תוכן:\n${p.content}\n`;
            exportText += `\n---------------------------\n\n`;
        });

        // 3. שיתוף במקום הורדה (זה מה שמונע את הקריסה ב-Acode)
        if (navigator.share) {
            await navigator.share({
                title: 'השירים שלי מ-Poetly',
                text: exportText
            });
            showToast("הגיבוי מוכן! בחר לאן לשלוח");
        } else {
            // אם במקרה אתה על מחשב ואין שיתוף, זה ינסה להוריד כקובץ
            const blob = new Blob([exportText], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Poetly_Backup.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast("הקובץ הורד");
        }

    } catch (e) {
        // אם המשתמש פשוט סגר את תפריט השיתוף בלי לבחור כלום, לא צריך להציג שגיאה
        if (e.name !== 'AbortError') {
            showToast("שגיאה ביצירת הגיבוי");
            console.error("Export Error:", e);
        }
    }
};
window.exportToExcel = async function () {
    try {
        showToast("מכין קובץ לאקסל... 📊");

        const { data: { session } } = await window.supabaseClient.auth.getSession();
        if (!session) return;

        const { data: poems, error } = await window.supabaseClient
            .from('poems')
            .select('title, content, created_at')
            .eq('user_id', session.user.id);

        if (error) throw error;
        if (!poems || poems.length === 0) {
            showToast("אין שירים לייצוא");
            return;
        }

        // 1. יצירת הכותרות של הטבלה
        let csvContent = "כותרת\tתוכן\tתאריך יצירה\n";

        // 2. הוספת השירים - שורה לכל שיר
        poems.forEach(p => {
            // מנקים את התוכן מירידות שורה כדי שלא יהרוס את מבנה האקסל
            const cleanContent = p.content.replace(/\n/g, " "); 
            const date = new Date(p.created_at).toLocaleDateString('he-IL');
            
            csvContent += `${p.title}\t${cleanContent}\t${date}\n`;
        });

        // --- הוספת התיקון לעברית (BOM) ---
        const BOM = '\uFEFF';
        const finalContent = BOM + csvContent;

        // 3. שיתוף הקובץ (בטוח ל-APK ול-Acode)
        if (navigator.share) {
            const blob = new Blob([finalContent], { type: "text/csv;charset=utf-8" });
            const file = new File([blob], "Poetly_Poems.csv", { type: "text/csv" });

            await navigator.share({
                title: 'ייצוא שירים לאקסל',
                files: [file]
            });
            showToast("הקובץ מוכן לשיתוף! 📈");
        } else {
            // הורדה רגילה למחשב
            const blob = new Blob([finalContent], { type: "text/csv;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Poetly_Export.csv`;
            document.body.appendChild(a); // הוספה זמנית למסמך (ליתר ביטחון)
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }

    } catch (e) {
        if (e.name !== 'AbortError') {
            console.error(e);
            showToast("שגיאה ביצירת קובץ אקסל");
        }
    }
};
document.addEventListener('DOMContentLoaded', async () => {
    // 1. בדיקה אם Supabase מוכן
    if (!window.supabaseClient) return;

    // 2. בדיקה אם יש משתמש מחובר בזיכרון
    const { data: { session } } = await window.supabaseClient.auth.getSession();

    if (session) {
        // אם יש משתמש - שלח אותו ישירות לעמוד הפרופיל/שירים
        console.log("משתמש מחובר נמצא:", session.user.email);
        updateProfilePage(); 
        // אם יש לך פונקציה שמראה את דף הרשימה, כדאי לקרוא גם לה
        // showPage('listPage'); 
    } else {
        // אם אין משתמש - תשאיר אותו בדף הלוגין
        console.log("אין משתמש מחובר");
        updateProfilePage(); // זה יציג את ה-Guest View שיצרנו
    }

    // 3. האזנה לשינויים במצב החיבור (התחברות/התנתקות בזמן אמת)
    window.supabaseClient.auth.onAuthStateChange((event, session) => {
        console.log("שינוי במצב חיבור:", event);
        updateProfilePage();
    });
});
