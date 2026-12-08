 /**
 * Street Dance Culture - 全站原生 JavaScript 互動模組（完整升級版）
 * 嚴格遵守零框架原則，所有功能皆為防禦性設計（跨分頁不報錯）
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initBeatSynthPlayer();
  initStatsCounter();
  initStyleFilterAndModal();
  initFaqAccordion();
  initInstructorBioToggle();
  initDanceStyleQuiz();
  initContactFormAndPreselect();
  initOutboundTracking();
});

/* ==========================================================================
   1. 手機版漢堡選單切換 (全站共用)
   ========================================================================== */
function initMobileNav() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (!navToggle || !navMenu) return;

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

/* ==========================================================================
   2. Web Audio API 互動節拍試聽器 (BPM Beat Synth)
   ========================================================================== */
function initBeatSynthPlayer() {
  const beatBtns = document.querySelectorAll('[data-play-bpm]');
  if (!beatBtns.length) return;

  let audioCtx = null;
  let timerId = null;
  let activeBtn = null;

  function stopBeat() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (activeBtn) {
      activeBtn.textContent = activeBtn.getAttribute('data-default-label');
      activeBtn.classList.remove('active');
      activeBtn = null;
    }
  }

  function playClick(isAccent) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = isAccent ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isAccent ? 185 : 105, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.13);
  }

  beatBtns.forEach((btn) => {
    btn.setAttribute('data-default-label', btn.textContent.trim());
    btn.addEventListener('click', () => {
      if (activeBtn === btn) {
        stopBeat();
        return;
      }
      stopBeat();

      const bpm = Number(btn.getAttribute('data-play-bpm')) || 100;
      const intervalMs = (60 / bpm) * 1000;
      let step = 0;

      activeBtn = btn;
      btn.classList.add('active');
      btn.textContent = `■ 停止節拍 (${bpm} BPM)`;

      playClick(true);
      timerId = setInterval(() => {
        step = (step + 1) % 4;
        playClick(step === 0 || step === 2);
      }, intervalMs);
    });
  });
}

/* ==========================================================================
   3. 滾動觸發數據計數器 (IntersectionObserver Stats Counter)
   ========================================================================== */
function initStatsCounter() {
  const counters = document.querySelectorAll('[data-count-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.getAttribute('data-count-target'));
        const suffix = el.getAttribute('data-count-suffix') || '';
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 40));

        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            el.textContent = `${target.toLocaleString()}${suffix}`;
            clearInterval(timer);
          } else {
            el.textContent = `${current.toLocaleString()}${suffix}`;
          }
        }, 30);

        obs.unobserve(el);
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((c) => observer.observe(c));
}

/* ==========================================================================
   4. 首頁 (index.html)：四大舞種篩選與動作拆解 Modal
   ========================================================================== */
function initStyleFilterAndModal() {
  const filterBtns = document.querySelectorAll('[data-filter]');
  const styleCards = document.querySelectorAll('[data-style-category]');
  const modal = document.getElementById('styleModal');
  const modalClose = document.getElementById('modalClose');

  const styleDetails = {
    hiphop: {
      title: 'HIP-HOP 嘻哈街舞',
      bpm: '85 – 115 BPM｜核心律動：Bounce & Rock',
      desc: '誕生於 1970 年代紐約布朗克斯區，強調身體隨重拍上下律動（Bounce）與前後搖擺（Rock），高度重視個人態度與音樂性。',
      moves: [
        'Running Man（經典跑馬步，訓練重心轉換）',
        'Steve Martin（派對招牌肩部與步伐律動）',
        'Salsa Step（融合拉丁腳步的流暢踩點）'
      ],
      playlist: 'https://www.youtube.com/results?search_query=old+school+hip+hop+dance+practice+music'
    },
    popping: {
      title: 'POPPING 機械震感舞',
      bpm: '90 – 120 BPM｜核心律動：Hit & Isolation',
      desc: '發源於加州弗雷斯諾（Fresno），透過肌肉瞬間收縮與放鬆產生視覺震動（Pop/Hit），結合電流（Wave）與定格技巧。',
      moves: [
        'Arm Wave（手臂電流波浪控制）',
        'Fresno（左右重心切換配合肌肉震點）',
        'Boogaloo Roll（胸腔、骨盆與膝蓋的立體畫圓）'
      ],
      playlist: 'https://www.youtube.com/results?search_query=popping+funk+dance+music+mix'
    },
    house: {
      title: 'HOUSE 浩室舞',
      bpm: '118 – 130 BPM｜核心律動：Jacking & Footwork',
      desc: '起源於芝加哥與紐約地下俱樂部，在快速輕快的電子節拍下，以流暢複雜的腳步（Footwork）與脊椎波浪律動（Jack）聞名。',
      moves: [
        'The Jack（驅動全身上下起伏的核心脊椎律動）',
        'Pas De Bourree（三拍快速交叉腳步）',
        'Lofting（貼近地板的流暢翻滾與地面動作）'
      ],
      playlist: 'https://www.youtube.com/results?search_query=house+dance+music+playlist'
    },
    locking: {
      title: 'LOCKING 鎖舞',
      bpm: '110 – 130 BPM｜核心律動：Lock & Point',
      desc: '由 Don Campbell 創立於洛杉磯，搭配熱鬧的 Funk 音樂，在快速旋轉手腕後突然「定格（Lock）」，充滿戲劇張力與互動幽默感。',
      moves: [
        'Uncle Sam Point（極具舞台張力的經典指人動作）',
        'Wrist Twirl & Lock（手腕快速翻轉後瞬間定住）',
        'Scoobot（結合跳躍與踢腿的招牌歡樂步伐）'
      ],
      playlist: 'https://www.youtube.com/results?search_query=locking+funk+dance+music'
    }
  };

  if (filterBtns.length && styleCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const target = btn.getAttribute('data-filter');
        styleCards.forEach((card) => {
          const cat = card.getAttribute('data-style-category');
          card.style.display = target === 'all' || target === cat ? 'flex' : 'none';
        });
      });
    });
  }

  const detailBtns = document.querySelectorAll('[data-open-style]');
  if (modal && detailBtns.length) {
    detailBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-open-style');
        const info = styleDetails[key];
        if (!info) return;

        document.getElementById('modalTitle').textContent = info.title;
        document.getElementById('modalBpm').textContent = info.bpm;
        document.getElementById('modalDesc').textContent = info.desc;

        const moveList = document.getElementById('modalMoves');
        moveList.innerHTML = info.moves.map((m) => `<li>${m}</li>`).join('');

        const ytLink = document.getElementById('modalYoutubeLink');
        ytLink.href = info.playlist;

        modal.classList.add('active');
      });
    });

    modalClose?.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }
}

/* ==========================================================================
   5. 首頁 (index.html)：新手 FAQ 手風琴開合
   ========================================================================== */
function initFaqAccordion() {
  const headers = document.querySelectorAll('.accordion-header');
  if (!headers.length) return;

  headers.forEach((header) => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.accordion-item').forEach((el) => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ==========================================================================
   6. 專業團隊 (team.html)：講師詳細經歷收合
   ========================================================================== */
function initInstructorBioToggle() {
  const toggleBtns = document.querySelectorAll('[data-toggle-bio]');
  if (!toggleBtns.length) return;

  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.card');
      const extra = card?.querySelector('.bio-extra');
      if (!extra) return;

      const isShown = extra.classList.toggle('show');
      btn.textContent = isShown ? '收合講師理念 ▲' : '查看授課理念與代表資歷 ▼';
    });
  });
}

/* ==========================================================================
   7. 服務項目 (services.html)：30 秒適合你的舞種小測驗
   ========================================================================== */
function initDanceStyleQuiz() {
  const optionBtns = document.querySelectorAll('.quiz-option-btn');
  const resultBox = document.getElementById('quizResult');
  if (!optionBtns.length || !resultBox) return;

  const recommendations = {
    hiphop: {
      name: 'HIP-HOP 嘻哈街舞',
      reason: '你喜歡自然隨性的節奏感與自在展現態度，Hip-Hop 的 Bounce 律動最能讓你快速融入音樂！'
    },
    popping: {
      name: 'POPPING 機械震感舞',
      reason: '你對身體控制與精準細節充滿興趣，練習肌肉震點與電流波浪會帶給你滿滿的成就感！'
    },
    house: {
      name: 'HOUSE 浩室舞',
      reason: '你熱愛輕快節奏與流暢的腳步移動，House 能讓你在揮灑汗水中體驗極致的自由與釋放！'
    },
    locking: {
      name: 'LOCKING 鎖舞',
      reason: '你個性熱情、喜歡歡樂且具舞台感染力的互動，Locking 充滿活力的 Funk 節奏就是你的最佳拍檔！'
    }
  };

  optionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      optionBtns.forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');

      const styleKey = btn.getAttribute('data-recommend');
      const rec = recommendations[styleKey];
      if (!rec) return;

      document.getElementById('quizStyleName').textContent = rec.name;
      document.getElementById('quizStyleReason').textContent = rec.reason;
      resultBox.style.display = 'block';
    });
  });
}

/* ==========================================================================
   8. 聯絡方式 (contact.html)：URL 參數自動帶入與表單驗證
   ========================================================================== */
function initContactFormAndPreselect() {
  const form = document.getElementById('contactForm');
  const serviceSelect = document.getElementById('serviceType');

  if (serviceSelect) {
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    if (plan) {
      serviceSelect.value = plan;
    }
  }

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const nameInput = document.getElementById('userName');
    const contactInput = document.getElementById('userContact');

    const nameErr = document.getElementById('nameError');
    if (!nameInput.value.trim()) {
      nameErr.style.display = 'block';
      isValid = false;
    } else {
      nameErr.style.display = 'none';
    }

    const contactErr = document.getElementById('contactError');
    if (!contactInput.value.trim()) {
      contactErr.style.display = 'block';
      isValid = false;
    } else {
      contactErr.style.display = 'none';
    }

    if (isValid) {
      const successBox = document.getElementById('formSuccess');
      successBox.style.display = 'block';
      form.reset();
    }
  });
}

/* ==========================================================================
   9. 全站導流轉換追蹤（15% KPI 數據記錄器）
   ========================================================================== */
function initOutboundTracking() {
  const ctaLinks = document.querySelectorAll('[data-track-cta]');
  ctaLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const label = link.getAttribute('data-track-cta');
      const count = Number(localStorage.getItem('sdc_outbound_clicks') || 0) + 1;
      localStorage.setItem('sdc_outbound_clicks', String(count));
      console.info(`[KPI 導流追蹤] 目標平台：${label}｜累計導流點擊次數：${count}`);
    });
  });
}  