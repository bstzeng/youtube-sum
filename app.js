(function () {
  "use strict";

  const videos = Array.isArray(window.YOUTUBE_NOTES) ? window.YOUTUBE_NOTES : [];

  // DOM References
  const htmlEl = document.documentElement;
  const bodyEl = document.body;
  const themeToggle = document.getElementById("theme-toggle");
  const brandHome = document.getElementById("brand-home");
  const backToListBtn = document.getElementById("back-to-list-btn");
  const toggleVideoPaneBtn = document.getElementById("toggle-video-pane-btn");
  const toggleVideoPaneLabel = document.getElementById("toggle-video-pane-label");
  const splitOrientationBtn = document.getElementById("split-orientation-btn");
  const splitOrientationLabel = document.getElementById("split-orientation-label");
  const toggleDrawerBtn = document.getElementById("toggle-drawer-btn");

  // Home View Elements
  const homeView = document.getElementById("home-view");
  const homeFooter = document.getElementById("home-footer");
  const statVideos = document.getElementById("stat-videos");
  const statChapters = document.getElementById("stat-chapters");
  const statDuration = document.getElementById("stat-duration");
  const searchInput = document.getElementById("search-input");
  const modeGridBtn = document.getElementById("mode-grid-btn");
  const modeListBtn = document.getElementById("mode-list-btn");
  const categoryFilters = document.getElementById("category-filters");
  const videoListEl = document.getElementById("video-list");
  const emptyStateEl = document.getElementById("empty-state");
  const resetFiltersBtn = document.getElementById("reset-filters");

  // Split View Elements
  const splitView = document.getElementById("split-view");
  const openTabsEl = document.getElementById("open-tabs");
  const splitBody = document.getElementById("split-body");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const playlistDrawer = document.getElementById("playlist-drawer");
  const closeDrawerBtn = document.getElementById("close-drawer-btn");
  const drawerListEl = document.getElementById("drawer-list");
  const paneLeft = document.getElementById("pane-left");
  const splitDivider = document.getElementById("split-divider");
  const ytPlayerHost = document.getElementById("yt-player-host");
  const toggleInfoMobileBtn = document.getElementById("toggle-info-mobile-btn");
  const mobileMiniTitle = document.getElementById("mobile-mini-title");
  const videoInfoPanel = document.getElementById("video-info-panel");

  const activeCategoryEl = document.getElementById("active-category");
  const activeDurationEl = document.getElementById("active-duration");
  const activeDateEl = document.getElementById("active-date");
  const activeTitleEl = document.getElementById("active-title");
  const activeChannelEl = document.getElementById("active-channel");
  const activeTagsEl = document.getElementById("active-tags");
  const activeTldrEl = document.getElementById("active-tldr");
  const openYoutubeLink = document.getElementById("open-youtube-link");
  const copyMdBtn = document.getElementById("copy-md-btn");

  const subtabBtns = Array.from(document.querySelectorAll(".subtab-btn"));
  const panelOverview = document.getElementById("panel-overview");
  const panelChapters = document.getElementById("panel-chapters");
  const panelHighlights = document.getElementById("panel-highlights");
  const chapterSearchInput = document.getElementById("chapter-search-input");
  const keyTakeawaysList = document.getElementById("key-takeaways-list");
  const chapterCountBadge = document.getElementById("chapter-count-badge");
  const outlineChaptersList = document.getElementById("outline-chapters-list");
  const timelineJumpList = document.getElementById("timeline-jump-list");
  const quotesList = document.getElementById("quotes-list");
  const sourceMetaBox = document.getElementById("source-meta-box");
  const outlineScroll = document.getElementById("outline-scroll");
  const toastEl = document.getElementById("toast");

  // State
  const state = {
    query: "",
    category: "全部",
    listMode: "grid", // 'grid' | 'list'
    view: "home", // 'home' | 'split'
    openTabIds: [],
    activeVideoId: null,
    activeChapterSec: null,
    activeSubtab: "overview",
    chapterQuery: "",
    splitOrientation: "horizontal", // 'horizontal' (left/right) | 'vertical' (top/bottom)
    leftPercent: 47,
    leftCollapsed: false,
    mobileInfoExpanded: false
  };

  let ytApiReady = false;
  let ytPlayer = null;
  let pendingSeekSec = null;
  let toastTimer = null;

  // Helpers
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getThumbnail(id) {
    return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
  }

  function getVideoById(id) {
    return videos.find((v) => v.id === id) || null;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem("yt-notes-theme");
    if (saved === "light" || saved === "dark") {
      htmlEl.setAttribute("data-theme", saved);
    }
    themeToggle.addEventListener("click", () => {
      const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      htmlEl.setAttribute("data-theme", next);
      localStorage.setItem("yt-notes-theme", next);
    });
  }

  // YouTube IFrame API lazy loader
  function loadYouTubeIframeAPI() {
    if (window.YT && window.YT.Player) {
      ytApiReady = true;
      return;
    }
    if (document.getElementById("yt-iframe-api-script")) return;
    window.onYouTubeIframeAPIReady = function () {
      ytApiReady = true;
      if (state.view === "split" && state.activeVideoId) {
        mountPlayer(state.activeVideoId, pendingSeekSec || 0);
        pendingSeekSec = null;
      }
    };
    const tag = document.createElement("script");
    tag.id = "yt-iframe-api-script";
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }

  function mountPlayer(videoId, startSeconds = 0) {
    loadYouTubeIframeAPI();
    if (ytPlayer && typeof ytPlayer.destroy === "function") {
      try {
        ytPlayer.destroy();
      } catch (_) {
        // ignore
      }
      ytPlayer = null;
    }

    ytPlayerHost.innerHTML = "";

    if (ytApiReady && window.YT && window.YT.Player) {
      const target = document.createElement("div");
      target.id = "yt-player-instance";
      ytPlayerHost.appendChild(target);
      ytPlayer = new window.YT.Player("yt-player-instance", {
        videoId: videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          start: Math.floor(startSeconds),
          autoplay: startSeconds > 0 ? 1 : 0
        }
      });
    } else {
      // Immediate responsive iframe fallback before YT API finishes loading
      const iframe = document.createElement("iframe");
      iframe.id = "yt-fallback-iframe";
      const startParam = startSeconds > 0 ? `&start=${Math.floor(startSeconds)}&autoplay=1` : "";
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1&enablejsapi=1${startParam}`;
      iframe.title = "YouTube 影片播放器";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      ytPlayerHost.appendChild(iframe);
    }
  }

  function seekToSeconds(sec, label) {
    const safeSec = Math.max(0, Math.floor(Number(sec) || 0));
    state.activeChapterSec = safeSec;
    highlightActiveChapter(safeSec);

    if (ytPlayer && typeof ytPlayer.seekTo === "function") {
      ytPlayer.seekTo(safeSec, true);
      if (typeof ytPlayer.playVideo === "function") {
        ytPlayer.playVideo();
      }
    } else if (state.activeVideoId) {
      const iframe = document.getElementById("yt-fallback-iframe");
      if (iframe) {
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(state.activeVideoId)}?rel=0&modestbranding=1&enablejsapi=1&start=${safeSec}&autoplay=1`;
      } else {
        pendingSeekSec = safeSec;
        mountPlayer(state.activeVideoId, safeSec);
      }
    }

    if (label) {
      showToast(`已跳轉至 ${label}`);
    }
  }

  // Stats & Categories
  function renderStats() {
    const totalChapters = videos.reduce((sum, v) => sum + (v.chapters ? v.chapters.length : 0), 0);
    const totalSec = videos.reduce((sum, v) => sum + (v.durationSeconds || 0), 0);
    const totalMins = Math.max(1, Math.round(totalSec / 60));

    statVideos.textContent = String(videos.length);
    statChapters.textContent = String(totalChapters);
    statDuration.textContent = `${totalMins} 分鐘`;
  }

  function renderCategoryFilters() {
    const cats = ["全部", ...Array.from(new Set(videos.map((v) => v.category).filter(Boolean)))];
    categoryFilters.innerHTML = cats
      .map(
        (cat) => `
          <button
            class="filter-pill ${state.category === cat ? "active" : ""}"
            type="button"
            role="tab"
            aria-selected="${state.category === cat}"
            data-category="${escapeHtml(cat)}"
          >${escapeHtml(cat)}</button>
        `
      )
      .join("");

    categoryFilters.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.category;
        renderCategoryFilters();
        renderVideoList();
      });
    });
  }

  function getFilteredVideos() {
    const q = state.query.trim().toLowerCase();
    return videos.filter((v) => {
      if (state.category !== "全部" && v.category !== state.category) return false;
      if (!q) return true;
      const hay = [
        v.title,
        v.channel,
        v.category,
        v.tldr,
        ...(v.tags || []),
        ...(v.chapters || []).map((c) => `${c.title} ${c.summary} ${(c.bullets || []).join(" ")}`)
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function renderVideoList() {
    const list = getFilteredVideos();
    videoListEl.classList.toggle("list-layout", state.listMode === "list");

    if (!list.length) {
      videoListEl.innerHTML = "";
      emptyStateEl.hidden = false;
      return;
    }

    emptyStateEl.hidden = true;
    videoListEl.innerHTML = list
      .map(
        (v) => `
          <article class="video-card" tabindex="0" role="button" data-video-id="${escapeHtml(v.id)}" aria-label="在切割分頁開啟：${escapeHtml(v.title)}">
            <div class="video-thumb-wrap">
              <img class="video-thumb" src="${getThumbnail(v.id)}" alt="${escapeHtml(v.title)}" loading="lazy" />
              <span class="thumb-badge">${escapeHtml(v.category)}</span>
              <span class="thumb-duration">${escapeHtml(v.duration)}</span>
            </div>
            <div class="video-card-body">
              <div class="video-card-meta">
                <span>${escapeHtml(v.channel)}</span>
                <span>·</span>
                <span>${escapeHtml(v.publishedAt)}</span>
              </div>
              <h2 class="video-card-title">${escapeHtml(v.title)}</h2>
              <p class="video-card-summary">${escapeHtml(v.tldr)}</p>
              <div class="video-card-footer">
                <span class="card-chapters-count">${(v.chapters || []).length} 個時間軸章節</span>
                <span class="open-split-cta">
                  <span>切割分頁觀看</span>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </article>
        `
      )
      .join("");

    videoListEl.querySelectorAll(".video-card").forEach((card) => {
      const open = () => openVideoInSplit(card.dataset.videoId);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function setDrawerOpen(open) {
    playlistDrawer.hidden = !open;
    drawerBackdrop.hidden = !open;
  }

  function setLeftCollapsed(collapsed) {
    state.leftCollapsed = collapsed;
    splitBody.classList.toggle("left-collapsed", collapsed);
    toggleVideoPaneLabel.textContent = collapsed ? "展開影片" : "收合影片";
    toggleVideoPaneBtn.setAttribute("aria-pressed", String(collapsed));
  }

  function setMobileInfoExpanded(expanded) {
    state.mobileInfoExpanded = expanded;
    videoInfoPanel.classList.toggle("mobile-collapsed", !expanded);
    toggleInfoMobileBtn.setAttribute("aria-expanded", String(expanded));
    const chevron = toggleInfoMobileBtn.querySelector(".mobile-info-chevron");
    if (chevron) chevron.textContent = expanded ? "收合資訊 ▴" : "影片資訊 ▾";
  }

  // Split-Pane Mode
  function setView(view) {
    state.view = view;
    const isSplit = view === "split";
    homeView.hidden = isSplit;
    homeFooter.hidden = isSplit;
    splitView.hidden = !isSplit;
    backToListBtn.hidden = !isSplit;
    toggleVideoPaneBtn.hidden = !isSplit;
    splitOrientationBtn.hidden = !isSplit;
    toggleDrawerBtn.hidden = !isSplit;
    bodyEl.classList.toggle("in-split-mode", isSplit);

    if (!isSplit) {
      setDrawerOpen(false);
      if (ytPlayer && typeof ytPlayer.pauseVideo === "function") {
        try {
          ytPlayer.pauseVideo();
        } catch (_) {
          // ignore
        }
      }
      if (location.hash && location.hash !== "#home") {
        history.pushState(null, "", "#home");
      }
      document.title = "YouTube 大綱筆記庫 — 主頁清單與切割分頁閱讀器";
    }
  }

  function openVideoInSplit(videoId, updateHash = true) {
    const video = getVideoById(videoId);
    if (!video) return;

    if (!state.openTabIds.includes(videoId)) {
      state.openTabIds.push(videoId);
    }

    const isSameVideo = state.activeVideoId === videoId && state.view === "split";
    state.activeVideoId = videoId;
    state.activeChapterSec = null;
    state.chapterQuery = "";
    chapterSearchInput.value = "";

    setView("split");
    renderOpenTabs();
    renderDrawerList();
    renderActiveVideoContent(video);

    if (!isSameVideo) {
      mountPlayer(video.id, 0);
      outlineScroll.scrollTop = 0;
    }

    document.title = `${video.title} — YouTube 大綱筆記庫`;
    if (updateHash) {
      const nextHash = `#v=${encodeURIComponent(videoId)}`;
      if (location.hash !== nextHash) {
        history.pushState(null, "", nextHash);
      }
    }
  }

  function closeTab(videoId) {
    const idx = state.openTabIds.indexOf(videoId);
    if (idx === -1) return;
    state.openTabIds.splice(idx, 1);

    if (!state.openTabIds.length) {
      state.activeVideoId = null;
      setView("home");
      return;
    }

    if (state.activeVideoId === videoId) {
      const nextId = state.openTabIds[Math.max(0, idx - 1)];
      openVideoInSplit(nextId);
    } else {
      renderOpenTabs();
    }
  }

  function renderOpenTabs() {
    openTabsEl.innerHTML = state.openTabIds
      .map((id) => {
        const v = getVideoById(id);
        if (!v) return "";
        const isActive = id === state.activeVideoId;
        return `
          <div class="video-tab ${isActive ? "active" : ""}" role="tab" aria-selected="${isActive}" data-tab-id="${escapeHtml(id)}" tabindex="0">
            <span class="video-tab-title" title="${escapeHtml(v.title)}">${escapeHtml(v.title)}</span>
            <button class="video-tab-close" type="button" data-close-id="${escapeHtml(id)}" aria-label="關閉分頁">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        `;
      })
      .join("");

    openTabsEl.querySelectorAll(".video-tab").forEach((tabEl) => {
      tabEl.addEventListener("click", (e) => {
        if (e.target.closest(".video-tab-close")) return;
        openVideoInSplit(tabEl.dataset.tabId);
      });
      tabEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openVideoInSplit(tabEl.dataset.tabId);
        }
      });
    });

    openTabsEl.querySelectorAll(".video-tab-close").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeTab(btn.dataset.closeId);
      });
    });
  }

  function renderDrawerList() {
    drawerListEl.innerHTML = videos
      .map(
        (v) => `
          <button class="drawer-item ${v.id === state.activeVideoId ? "active" : ""}" type="button" data-video-id="${escapeHtml(v.id)}">
            <img src="${getThumbnail(v.id)}" alt="" loading="lazy" />
            <div class="drawer-item-info">
              <span class="drawer-item-title">${escapeHtml(v.title)}</span>
              <span class="drawer-item-meta">${escapeHtml(v.channel)} · ${escapeHtml(v.duration)}</span>
            </div>
          </button>
        `
      )
      .join("");

    drawerListEl.querySelectorAll(".drawer-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        openVideoInSplit(btn.dataset.videoId);
        setDrawerOpen(false);
      });
    });
  }

  function renderActiveVideoContent(video) {
    activeCategoryEl.textContent = video.category;
    activeDurationEl.textContent = `片長 ${video.duration}`;
    activeDateEl.textContent = `發布 ${video.publishedAt}`;
    activeTitleEl.textContent = video.title;
    mobileMiniTitle.textContent = video.title;
    activeChannelEl.textContent = video.channel;
    openYoutubeLink.href = video.url;
    activeTldrEl.textContent = video.tldr;
    setMobileInfoExpanded(false);

    activeTagsEl.innerHTML = (video.tags || [])
      .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
      .join("");

    keyTakeawaysList.innerHTML = (video.takeaways || [])
      .map(
        (item) =>
          `<li><strong>${escapeHtml(item.label)}：</strong>${escapeHtml(item.detail)}</li>`
      )
      .join("");

    renderChapters(video);

    quotesList.innerHTML = (video.quotes || [])
      .map(
        (q) => `
          <blockquote class="quote-card">
            <p class="quote-text">「${escapeHtml(q.text)}」</p>
            <div class="quote-foot">
              <span>— ${escapeHtml(q.speaker)}</span>
              <button class="ts-btn" type="button" data-seek="${q.seconds}" data-ts-label="${escapeHtml(q.time)}">▶ ${escapeHtml(q.time)}</button>
            </div>
          </blockquote>
        `
      )
      .join("");

    const sn = video.sourceNotes || {};
    sourceMetaBox.innerHTML = `
      <div class="source-meta-item"><span>影片 ID</span><strong>${escapeHtml(video.id)}</strong></div>
      <div class="source-meta-item"><span>整理語系</span><strong>${escapeHtml(sn.summaryLanguage || "繁體中文")}</strong></div>
      <div class="source-meta-item"><span>收錄日期</span><strong>${escapeHtml(video.addedAt || video.publishedAt)}</strong></div>
      <div class="source-meta-item"><span>資料來源</span><strong>${escapeHtml(sn.transcriptSource || "YouTube 逐字稿與章節")}</strong></div>
    `;

    bindSeekButtons(quotesList);
  }

  function renderChapters(video) {
    const q = state.chapterQuery.trim().toLowerCase();
    const allChapters = video.chapters || [];
    const filtered = q
      ? allChapters.filter((c) =>
          `${c.time} ${c.title} ${c.summary} ${(c.bullets || []).join(" ")}`.toLowerCase().includes(q)
        )
      : allChapters;

    chapterCountBadge.textContent = q ? `符合 ${filtered.length} / ${allChapters.length} 節` : `共 ${allChapters.length} 節`;

    if (!filtered.length) {
      outlineChaptersList.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;">找不到符合「${escapeHtml(state.chapterQuery)}」的章節。</p>`;
      timelineJumpList.innerHTML = outlineChaptersList.innerHTML;
      return;
    }

    outlineChaptersList.innerHTML = filtered
      .map(
        (c) => `
          <article class="chapter-item ${state.activeChapterSec === c.seconds ? "active-chapter" : ""}" data-chapter-sec="${c.seconds}">
            <div class="chapter-head">
              <button class="ts-btn" type="button" data-seek="${c.seconds}" data-ts-label="${escapeHtml(c.time)}">▶ ${escapeHtml(c.time)}</button>
              <h4 class="chapter-title">${escapeHtml(c.title)}</h4>
            </div>
            ${c.summary ? `<p class="chapter-summary">${escapeHtml(c.summary)}</p>` : ""}
            ${
              c.bullets && c.bullets.length
                ? `<ul class="chapter-bullets">${c.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
                : ""
            }
          </article>
        `
      )
      .join("");

    timelineJumpList.innerHTML = filtered
      .map(
        (c) => `
          <button class="timeline-row ${state.activeChapterSec === c.seconds ? "active-chapter" : ""}" type="button" data-seek="${c.seconds}" data-ts-label="${escapeHtml(c.time)}" data-chapter-sec="${c.seconds}">
            <span class="ts-btn">▶ ${escapeHtml(c.time)}</span>
            <span class="timeline-row-title">${escapeHtml(c.title)}</span>
          </button>
        `
      )
      .join("");

    bindSeekButtons(outlineChaptersList);
    bindSeekButtons(timelineJumpList);
  }

  function bindSeekButtons(container) {
    container.querySelectorAll("[data-seek]").forEach((btn) => {
      btn.addEventListener("click", () => {
        seekToSeconds(Number(btn.dataset.seek), btn.dataset.tsLabel);
      });
    });
  }

  function highlightActiveChapter(sec) {
    document.querySelectorAll("[data-chapter-sec]").forEach((el) => {
      el.classList.toggle("active-chapter", Number(el.dataset.chapterSec) === sec);
    });
  }

  // Copy Markdown
  function buildMarkdown(video) {
    const lines = [
      `# ${video.title}`,
      "",
      `- **頻道**：${video.channel}`,
      `- **連結**：${video.url}`,
      `- **片長**：${video.duration} ｜ **發布**：${video.publishedAt}`,
      `- **分類**：${video.category}`,
      "",
      "## 一句話掌握",
      video.tldr,
      "",
      "## 核心重點摘要",
      ...(video.takeaways || []).map((t) => `- **${t.label}**：${t.detail}`),
      "",
      "## 時間軸結構化大綱",
      ...(video.chapters || []).flatMap((c) => [
        `### [${c.time}] ${c.title}`,
        c.summary || "",
        ...(c.bullets || []).map((b) => `- ${b}`),
        ""
      ])
    ];
    return lines.join("\n").trim() + "\n";
  }

  // Subtabs inside Right Pane
  function setSubtab(name) {
    state.activeSubtab = name;
    subtabBtns.forEach((btn) => {
      const active = btn.dataset.subtab === name;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    panelOverview.hidden = name !== "overview";
    panelChapters.hidden = name !== "chapters";
    panelHighlights.hidden = name !== "highlights";
    outlineScroll.scrollTop = 0;
  }

  // Resizable Splitter
  function applySplitSize(pct) {
    const clamped = Math.min(72, Math.max(28, pct));
    state.leftPercent = clamped;
    paneLeft.style.flexBasis = `${clamped}%`;
  }

  function initSplitter() {
    let dragging = false;

    const onMove = (clientX, clientY) => {
      if (!dragging) return;
      const rect = splitBody.getBoundingClientRect();
      if (state.splitOrientation === "horizontal") {
        const pct = ((clientX - rect.left) / rect.width) * 100;
        applySplitSize(pct);
      } else {
        const pct = ((clientY - rect.top) / rect.height) * 100;
        applySplitSize(pct);
      }
    };

    splitDivider.addEventListener("pointerdown", (e) => {
      dragging = true;
      splitDivider.classList.add("dragging");
      bodyEl.style.userSelect = "none";
      // Prevent iframe from swallowing pointer events while dragging
      const iframe = ytPlayerHost.querySelector("iframe");
      if (iframe) iframe.style.pointerEvents = "none";
      splitDivider.setPointerCapture(e.pointerId);
    });

    splitDivider.addEventListener("pointermove", (e) => {
      onMove(e.clientX, e.clientY);
    });

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      splitDivider.classList.remove("dragging");
      bodyEl.style.userSelect = "";
      const iframe = ytPlayerHost.querySelector("iframe");
      if (iframe) iframe.style.pointerEvents = "";
    };

    splitDivider.addEventListener("pointerup", stopDrag);
    splitDivider.addEventListener("pointercancel", stopDrag);

    // Keyboard support for divider
    splitDivider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        applySplitSize(state.leftPercent - 4);
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        applySplitSize(state.leftPercent + 4);
      }
    });

    splitOrientationBtn.addEventListener("click", () => {
      const next = state.splitOrientation === "horizontal" ? "vertical" : "horizontal";
      state.splitOrientation = next;
      const isVert = next === "vertical";
      splitBody.classList.toggle("vertical-split", isVert);
      splitDivider.setAttribute("aria-orientation", isVert ? "horizontal" : "vertical");
      splitOrientationLabel.textContent = isVert ? "上下切割" : "左右切割";
      applySplitSize(isVert ? 44 : 47);
    });
  }

  // Hash Routing
  function syncFromHash() {
    const hash = location.hash || "";
    const match = hash.match(/^#v=([^&]+)/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      if (getVideoById(id)) {
        openVideoInSplit(id, false);
        return;
      }
    }
    setView("home");
  }

  // Bind UI Events
  function bindEvents() {
    searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      renderVideoList();
    });

    modeGridBtn.addEventListener("click", () => {
      state.listMode = "grid";
      modeGridBtn.classList.add("active");
      modeListBtn.classList.remove("active");
      renderVideoList();
    });

    modeListBtn.addEventListener("click", () => {
      state.listMode = "list";
      modeListBtn.classList.add("active");
      modeGridBtn.classList.remove("active");
      renderVideoList();
    });

    resetFiltersBtn.addEventListener("click", () => {
      state.query = "";
      state.category = "全部";
      searchInput.value = "";
      renderCategoryFilters();
      renderVideoList();
    });

    brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      setView("home");
    });

    backToListBtn.addEventListener("click", () => {
      setView("home");
    });

    toggleVideoPaneBtn.addEventListener("click", () => {
      setLeftCollapsed(!state.leftCollapsed);
    });

    toggleInfoMobileBtn.addEventListener("click", () => {
      setMobileInfoExpanded(!state.mobileInfoExpanded);
    });

    toggleDrawerBtn.addEventListener("click", () => {
      setDrawerOpen(playlistDrawer.hidden);
    });

    closeDrawerBtn.addEventListener("click", () => {
      setDrawerOpen(false);
    });

    drawerBackdrop.addEventListener("click", () => {
      setDrawerOpen(false);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !playlistDrawer.hidden) {
        setDrawerOpen(false);
      }
    });

    subtabBtns.forEach((btn) => {
      btn.addEventListener("click", () => setSubtab(btn.dataset.subtab));
    });

    chapterSearchInput.addEventListener("input", (e) => {
      state.chapterQuery = e.target.value;
      const v = getVideoById(state.activeVideoId);
      if (v) renderChapters(v);
    });

    copyMdBtn.addEventListener("click", async () => {
      const v = getVideoById(state.activeVideoId);
      if (!v) return;
      const md = buildMarkdown(v);
      try {
        await navigator.clipboard.writeText(md);
        showToast("已複製 Markdown 大綱到剪貼簿");
      } catch (_) {
        showToast("複製失敗，請確認瀏覽器剪貼簿權限");
      }
    });

    window.addEventListener("hashchange", syncFromHash);
  }

  // Boot
  initTheme();
  renderStats();
  renderCategoryFilters();
  renderVideoList();
  initSplitter();
  bindEvents();
  syncFromHash();
})();
