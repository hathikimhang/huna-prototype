(function () {
  const INITIAL_STATE = 'empty'; // 'closed' | 'open' | 'loading' | 'one' | 'multi' | 'empty'
  const INITIAL_QUERY = 'Túi xách da cá sấu';

  const PRODUCTS = [
    { id: 'p1', name: 'Áo Sơ Mi Linen Trắng Ngà', category: 'Áo sơ mi', group: 'clothing', price: 1850000, oldPrice: null, badge: 'MỚI', tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrCRPqzX9QHvUTdA_i1eE-A4ak8EDCOAEEK0TTJmtNQqqpbA4ubGmNU1rYXzOWY0OVLqTFtDE6Bt5Bb8Of59ETe8qqJxIATSERJM5vT3Z2So1SST9ZH9LvT6_RpEZElaAaRFKekearaJF3CI0ipyaTu_1G-VOmtmX4RtvzpOa4cMQygmYA9DvyUNgvJKPz527SiZj2maklC2pQHpMLASrMjvs2nRuaDMhcvJsO3oBdlRaYW4hehov1r_3mVX8gooBw', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBhY4yivTzyI5jPGa-8uLL5u2mTNwgonflv0jnyE6_fOuVEPgqDnDtzKuh31XjR8f-D9Q6Cf8RLfnE9faq1zR8_pVycs30fBtQIA9GfhO4UXVcr9a9lU2b4X3TjD9xMwzweBt5uudO6CAj-yxSXHgjY8Uf5n1qlZUeRvjQgndpcqRHIubB-lW5thAnM4EYEsZkR9gwnnfCmqg27mPrMG2WI5tXcRpg6a1g-wMO2loyct0d2UKDKcaNMYM10JZixsA' },
    { id: 'p2', name: 'Áo Sơ Mi Lụa Cổ Đức', category: 'Áo sơ mi', group: 'clothing', price: 1650000, oldPrice: 1950000, badge: '-15%', tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrCPvca00Se6yl7C_LNg6X3WhRnKPKG3BymZT08wLmt2XS05tRuurL-KraB6lFKJd4_29QR8SuD_e7UIETygDkEvYC4zDLHR1Lpj1GrvbXQ2lPuJyD6Lw1TjBYcP46Rt-jRKTJHXe5Rs09LiSl_YaW9I0mdGtv-ob1AsYoBCLeiPCHI4NEZAUZtnS_UOJ2e17PSBWxYJMvtEPxMamnuSzft_5o1pxOWlaNNjLg5yvl4vWrDt6UAYEdn2sQw89gQxJ15egxe4', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrCRPqzX9QHvUTdA_i1eE-A4ak8EDCOAEEK0TTJmtNQqqpbA4ubGmNU1rYXzOWY0OVLqTFtDE6Bt5Bb8Of59ETe8qqJxIATSERJM5vT3Z2So1SST9ZH9LvT6_RpEZElaAaRFKekearaJF3CI0ipyaTu_1G-VOmtmX4RtvzpOa4cMQygmYA9DvyUNgvJKPz527SiZj2maklC2pQHpMLASrMjvs2nRuaDMhcvJsO3oBdlRaYW4hehov1r_3mVX8gooBw' },
    { id: 'p3', name: 'Áo Blazer Linen Cát', category: 'Áo khoác', group: 'clothing', price: 3250000, oldPrice: null, badge: 'NỔI BẬT', tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrBzLhBjWIK9Mwonq9kMQGVDUXit1nUkhscYkxJ1zQSKDaFeReBr7Hd2tt8gxRqvUuGkYpthIPUBqaVDBdwusYxmlWlOuXmhxnkEhUpxrtB-91NS3LssExbIghoj8FQc4Suh6ih-ZEw0jbI1z9rIgo6nTnmGiYSAMlPztSjTh7wDn2lBZmFlUBk5rF_o7jsLcLpd_BE6W8T9ewgGoqit4YfDrpZVURm66ZxEctzNNKiE9OeiusAG84cYtig2KP8', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrDFiuE3b38ZWnaldvGcF0bxn5dkS3GgvdqByxJBhl-_BnA6MmudSUWGN3oYX1MHqXWv2ilNSbBpY1RjdQ9OYcuNLuMugV0dG1Y7Rze0dPeHa4PQ5_92t_MZ3thv1z-RchxtUA8bS_pRG3oATLSUTsez3qmhwxexsmyowsJvrLySgbD_hV-UasdYd3frhzVIX_j0NmBxQQHSLUxtGpmPZH1kS89AucvUm6yW1eH6t0nP4aZP53CtX49JTT8' },
    { id: 'p4', name: 'Đầm Lụa Midi Cổ Đổ', category: 'Đầm', group: 'clothing', price: 2950000, oldPrice: null, badge: 'MỚI', tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrCJNaDIFBT27N3Yz7vBPuc0l6Lqxn5BydPNrpd5GzpWlqCcoHroCM8mcprBMbxy6Id5KhdK2_Bfzzvr85m6kMUWHcv68KYCAJ0bpIVuxGjBiSX7SvZvHch4fkjKsLoRFxB0TEUKMuKQFeT7ny58gIdc3SOfYHytvVQPCs0hsGTLqzH0phwLMwL88mHhHtQIFam1oJwedYf8A_E81lxKSsTNDx-oXZDdgkFTd0E8-EtnKCcSJlOHhaVygf0nUZE491I', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBbT2ePjqV8x6WS5veFDagCe_7hdrabrVbDK-EfsAhU_RCty1dCm22IZJXcPnMec9s674hXvlpYrFuW1H471CErAG0fPpoSYCAxxeCGxCCk2UwDdtvvKXrz79m02uRsOOlXxWa1JbYr5BG8N_2lw036CbmqFez4thB9ub96OujBcElRyKkJslrbqSPL9Mm7kvlvGNMkFBuZF8JYR-nFavr-ewRLHVP-Ut-VZus1upCmVhuDn1_ibCCWYZdXdgvMpuPK' },
    { id: 'p5', name: 'Đầm Lụa Dự Tiệc Lumina', category: 'Đầm', group: 'clothing', price: 3450000, oldPrice: null, badge: null, tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrB_oor0EmghArChDrRd9CzUiA9ZSCkC-c43XuHClqdWeoDTqyyzKGpFf0YoAesRRZSRnnGamQj2uWBjeDXbktaUPyN3NmCWdmWy3UmMrT-ZGAYig9ebWT9-opFDACVYplkvYdwkN-nBz5rdeF163OnDRnT0_kcpPx_7RzZCR-6H-q0q2_CSnPd87xXOA49n687EQR0TZH0MaONiJY_4--_EuJI7X9LS1gNETn17fcB0zJ-pIN_n6cD2gi0VBuT9', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrCJNaDIFBT27N3Yz7vBPuc0l6Lqxn5BydPNrpd5GzpWlqCcoHroCM8mcprBMbxy6Id5KhdK2_Bfzzvr85m6kMUWHcv68KYCAJ0bpIVuxGjBiSX7SvZvHch4fkjKsLoRFxB0TEUKMuKQFeT7ny58gIdc3SOfYHytvVQPCs0hsGTLqzH0phwLMwL88mHhHtQIFam1oJwedYf8A_E81lxKSsTNDx-oXZDdgkFTd0E8-EtnKCcSJlOHhaVygf0nUZE491I' },
    { id: 'p6', name: 'Áo Len Cashmere Cổ Tròn', category: 'Áo', group: 'clothing', price: 1890000, oldPrice: null, badge: null, tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrDOWWDC8gRdJm-Xrk7mu8eBKIQIm_kCVyo5iqK2vqN1vNWC03SqVLjru19Z-ZIdC_pg20ywa_Ddh3Ve682sqqU_YRKAaU41A_2mWv42nv-FdsLUyUhuIp7yII8SBYptKoy5VWp7sY_v63s9v3eSq0ePvAZehiBe_h68OJv2l9h06D7AiHvtjhUtQ6KwgGMYv4PzZ8BQ5UVVSGy39w8oClOTGwqluY5Bj7isH0DiDsRyiT96v_pIFNpjyFz5LHeFVQ', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrB9C-k3f4hy_lsTcizzAsSO50qf7y58otR7pkFGFCnc5eUeFQBLtDp7Rjznzg1LQ_t3rzZSHRPMH2JgCgLR6Y0otaA6LVE0u3SrFtI0BKOobOh5_0pYt0d3vuXjplD_-VwR2oFzQwZwy5tWhirb8uIM6il1vMZrbfM-tw-H1EkHXf34GQ9g97xZTq-uabN3J8s7YCv6iwLYRZbNk_X91BQsQODjnlCVSPhWnk8E3hZRdKtpMD7IjpsssLkb7WeKLwQ' },
    { id: 'p7', name: 'Quần Tây Wool Ống Suông', category: 'Quần', group: 'clothing', price: 2120000, oldPrice: 2500000, badge: '-15%', tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrBQMYX6E0bCj5T-cMyGkq5k4wNzOvCp4FI_uI_-GvWcJQQezRImQTh9mOJL4S5ZY804ErqIvlRaaCo_3jp3imXKUUXgJYF_tPxpwL3CnMqaQKKZFySqTOhddRa1_MzR7AV-t96cXI91JuSZVkywisf04Rcz83aY9BDMrOJ1jdTI1jxXvaenFb7uXhZoWhzQPyxjF0ydfejTobrwh04QvKFGqVpwjlWLW0u6UuWroabAyVak6T58v5udQpN5fWaWuok', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g' },
    { id: 'p8', name: 'Nhẫn Bạc Đính Đá Solitaire', category: 'Nhẫn bạc', group: 'jewelry', price: 2950000, oldPrice: null, badge: 'MỚI', tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrDmvblIEOqzG3jVQIkhzVdoJsv5fQkcTFfhH9LQg2zXovI4R_0U3OHw1ubPUY8TXLafrA-TuNq7EMS2FlIs4Tr6K0hKcGMpVTvvSgzbXgTcP7rniWpka1xrJ1i19uhJ-wQo2S4hjQwT-Azvkam8N51sToVXniePDH3lClcEgKgQBVzsi66eKcKiYsW48RQsSWGT6ISGZlz_OyUnSiIHWxy__vvMnFfyRjzZ_b6Hg72yC-aADU8vxuag4oXI', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrCz4Xxc4x3b33kpGQKNITkXvjL01JNTKby-nt-4n0WPQxl4DmGVOgBYsu_Fb2ir7AXBDsJQD-uDaUVuIXvzA4R1RSbE-pQMKdN-94_VNlTCc15AvfJJNQhawPkzP099FC9IpOU1hLlbIQzR0lkj5DRE14RuVORB_IbJTEV-6Ya1-c-8Wag6EoceqjI6a8NRQy9LYo3_uxTtcWXi854XhrBQfbhA9Xh_MFXzjA6l3KvWPBNh72DQTptTuOAO5SGi6kB6' },
    { id: 'p9', name: 'Vòng Tay Bản Vàng Điêu Khắc', category: 'Vòng tay', group: 'jewelry', price: 3690000, oldPrice: null, badge: 'NỔI BẬT', tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrDGjFfBBFMYa-n48gi7s-q7QcFgHiBfIz8UR4gQnVlZ6qCNcaqpkK8Rv1u9h4j596xf2rXeg8h1llEvxu52OFXe6rhIOcJ6npKE5P6Xo9R9LAmWzMytHtM_rC34TYbyeIj4SkvTvtf65L03t7nMzVZfkGXpk73XsXFXK1JVrA3EuPMEuXe-HpHCNZ_XorNRPIcPt6OLMyCLx9L75ernvQ6rlw2K71bVoGoli6OtD8-DKUGhkJAfkBGSdqbG', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBTS6vDsLuS6230FHth0OpdPBqRPzXnN420MCf56tnJE72EgQ4l0U8Qo7yRoJ6fTzXfSx_5AT_QR6q_o6h78aF4ek1ijBPgOiUtbnDhU2mFc7OlH-6PC4C22FJ4pvddAwdS62xLwJ7IwOm8RDl_6_JrIs5DP2Y-N2bjRPKDqxGy0IpEBN-hS-73ejtkZrlINLn0F7QBx6QMonppFWhYEer1kJsgcH7Q5ZQAwanCb90onAHDg3xnfGogUy_FdB2ESL8Q' },
    { id: 'p10', name: 'Lắc Tay Bạc Thanh Mảnh', category: 'Vòng tay', group: 'jewelry', price: 1950000, oldPrice: null, badge: null, tryon: false, img: 'https://lh3.googleusercontent.com/aida/ALJJyrChzEdeyKCrE0rbEFPDTRYCnQy54BIRAKqZrQV_lT0dzPtu0GsV7AWmXEyDfqgw-8mf27W_BzgvaZY3sAoVXyX686q4oLGonsA8pfZLeRmd1qTIYtqycdGZTO788fhqweXVyK5Is7qe4NQ4VSTmvLXT_1en1R0Ay8LOoSgy9wVf_GlwHodSaOyjhJIRQ0sZooHK8cP2byUEMdc1PnoYymlFWasXrfrDki3OxvcaVKJ6iOjki1ns-dN1-Vv-ZxN5TA', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrAZZksb3IXs4VeMxuzaKWhxoZM_6aIIAWg5t-yibTtTjbheadpC5nI5ieIsdJKhewIaEr2ZBw-SHW9KZTIceaVHQzBIpAj_fFdsbEpK6NmhEvq3bxHyEnwSP185tNioYUuUcGcvvaKyRE_qkdlLkRRPFNS68g5wd15-8pJwbvcluySxWLaOFMt7YxBVd108b-eUaTFauUKkcfi60j8_J6LxMEXt7UmbT_qoZruUbMLV9fWO1ZxG920kas-F5Q' },
    { id: 'p11', name: 'Hoa Tai Ngọc Trai Akoya', category: 'Hoa tai', group: 'jewelry', price: 1850000, oldPrice: null, badge: null, tryon: true, img: 'https://lh3.googleusercontent.com/aida/ALJJyrA1kxYGVWcvvp09IE_e0t1mgznZmCE9Pp3b4eKvNDbCIGC-JRL-mf29JxtJ5mG2w4_rZ2zIDYAVMIMbsWFNL9KWMok_X0cT5VUKXoIwH6j8pgbxICB4JYZw8xYjwSSyWM866xhVZ99LkBZfJJx-ao5YM7vntV6DayxdvvuDV41ZzbstWa1_VrzKwe9rgoWKPXpmitSbGor3hoH2UOq1Lh0cVK7JWGHm4ci1FLqT49MAQzyNtsPqjRw-TJAlPX_T2zg', hoverImg: 'https://lh3.googleusercontent.com/aida/ALJJyrD5AdDRLVmAkafV0qCHHWFh77s5sDXnenHd0gSMmccXtJ4aW_bfLsbFjPqvKimC2sYCXEMOA6zm_W9BAZlsAA4UcP_G6ey26L7s8-xawNSg12EcX9kXebhsjqyGXMCxAdyak38diSKgM450QqJYz26OF8IW-df3GDZt1Or6nyh_PpGSF7Pl1QsS4-XlTZzfkVDhzFCiwkMGXmjfeUcUMTgEDeiAxxRPUYzqHMVy0mgizSApOP23Y9lPvExOMfWcGQQ' }
  ];

  const el = (id) => document.getElementById(id);
  const formatVND = (n) => n.toLocaleString('vi-VN') + 'đ';
  const normalizeVi = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

  let isOpen = false;
  let debounceTimer = null;
  let searchSeq = 0;

  function setPanelState(mode, query, results) {
    const hc = el('hero-content');
    if (hc) hc.classList.toggle('invisible', isOpen && (mode === 'results' || mode === 'loading'));
    ['search-state-suggested', 'search-state-loading', 'search-state-results', 'search-state-empty'].forEach((id) => {
      el(id).classList.add('hidden');
      el(id).classList.remove('flex');
    });

    const clearBtn = el('header-search-clear');
    if (query && query.trim().length > 0) {
      clearBtn.classList.remove('hidden');
      clearBtn.classList.add('inline-flex');
    } else {
      clearBtn.classList.add('hidden');
      clearBtn.classList.remove('inline-flex');
    }

    if (mode === 'suggested') {
      el('search-state-suggested').classList.remove('hidden');
      el('search-state-suggested').classList.add('flex');
    } else if (mode === 'loading') {
      el('search-state-loading').classList.remove('hidden');
      el('search-state-loading').classList.add('flex');
    } else if (mode === 'results') {
      el('search-state-results').classList.remove('hidden');
      el('search-state-results').classList.add('flex');
      renderResults(query, results);
    } else if (mode === 'empty') {
      el('search-state-empty').classList.remove('hidden');
      el('search-state-empty').classList.add('flex');
      el('live-search-empty-desc').textContent = `Không tìm thấy sản phẩm phù hợp với từ khóa ‘${query}’. Vui lòng thử tìm kiếm bằng từ khóa khác.`;
    }
  }

  function renderResults(query, list) {
    el('live-search-summary').textContent = `Tìm thấy ${list.length} sản phẩm cho từ khóa ‘${query}’`;
    const displayList = list.slice(0, 4);
    const grid = el('live-search-grid');

    grid.innerHTML = displayList.map((p) => `
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="flex flex-col justify-between gap-unit-sm h-full">
        <div class="flex flex-col gap-unit-sm">
          <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="relative w-full aspect-square bg-light-surface-container-low overflow-hidden group block">
            <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover object-center transition-transform duration-card-hover ease-card-hover group-hover:scale-105">
            <button type="button" onclick="event.preventDefault();" aria-label="Thêm ${p.name} vào yêu thích" class="absolute top-2 left-2 w-8 h-8 rounded-full bg-light-background/90 text-light-on-surface flex items-center justify-center hover:text-light-primary-container transition-colors">
              <span class="material-symbols-outlined text-title-md icon-weight-light" aria-hidden="true">favorite</span>
            </button>
            ${p.badge ? `<div class="absolute top-0 right-0 p-unit-xs"><span class="bg-light-on-surface text-light-background px-unit-sm py-unit-xs font-body text-label-md font-semibold uppercase" data-design-text-token="label-md">${p.badge}</span></div>` : ''}
          </a>
          <div class="flex flex-col gap-unit-xs">
            <span class="font-body text-label-sm uppercase tracking-wider text-light-on-surface/80" data-design-text-token="label-sm">${p.category}</span>
            <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="font-body text-title-md font-medium text-light-on-surface hover:text-light-primary-container transition-colors line-clamp-1" data-design-text-token="title-md">${p.name}</a>
            <div class="flex items-baseline gap-unit-sm">
              <span class="font-body text-title-md font-bold text-light-on-surface tabular-nums" data-design-text-token="title-md">${formatVND(p.price)}</span>
              ${p.oldPrice ? `<span class="font-body text-body-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="body-sm">${formatVND(p.oldPrice)}</span>` : ''}
            </div>
          </div>
        </div>
        <footer class="flex flex-col gap-unit-xs pt-unit-xs">
          ${p.tryon ? `
            <a href="../../pages/03-virtual-tryon/try-on-clothing-mvp.html?type=${p.group}&product=${p.id}" class="w-full inline-flex items-center justify-center gap-unit-xs bg-light-primary text-light-on-primary px-unit-sm py-unit-xs rounded-xs font-body text-label-md font-semibold hover:opacity-90 transition-opacity">
              <span class="material-symbols-outlined text-title-sm" aria-hidden="true">auto_awesome</span>
              <span data-design-text-token="label-md">Thử ảo ngay</span>
            </a>
          ` : ''}
          <button type="button" data-add-cart="${p.name}" data-add-price="${p.price}" data-add-img="${p.img}" class="btn-search-add-cart w-full inline-flex items-center justify-center gap-unit-xs border border-light-outline-variant bg-light-background text-light-on-surface hover:border-light-primary px-unit-sm py-unit-xs rounded-xs font-body text-label-md font-semibold transition-colors">
            <span data-design-text-token="label-md">Thêm vào giỏ</span>
          </button>
        </footer>
      </article>
    `).join('');

    const viewAllWrap = el('live-search-view-all-wrap');
    if (list.length > 4) {
      viewAllWrap.classList.remove('hidden');
      viewAllWrap.classList.add('flex');
      el('btn-view-all-text').textContent = `Xem tất cả kết quả (${list.length})`;
      el('btn-view-all-results').href = `../../pages/02-product-catalog/search-results.html?q=${encodeURIComponent(query)}`;
    } else {
      viewAllWrap.classList.add('hidden');
      viewAllWrap.classList.remove('flex');
    }

    document.querySelectorAll('.btn-search-add-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        closePanel();
        openMiniCart(btn.getAttribute('data-add-cart'), Number(btn.getAttribute('data-add-price')), btn.getAttribute('data-add-img'));
      });
    });
  }

  function openMiniCart(name, price, img) {
    const body = el('mini-cart-body');
    body.innerHTML = `
      <div class="flex items-center gap-unit-sm p-unit-sm border border-light-outline-variant rounded-xs">
        <img src="${img}" alt="${name}" class="w-14 h-16 object-cover rounded-xs shrink-0">
        <div class="flex flex-col min-w-0">
          <span class="font-body text-body-sm font-semibold text-light-on-surface truncate">${name}</span>
          <span class="font-body text-body-sm text-light-on-surface-variant tabular-nums">${formatVND(price)}</span>
        </div>
      </div>
    `;
    el('mini-cart-drawer').classList.remove('hidden');
    el('mini-cart-drawer').classList.add('flex');
  }
  el('btn-close-minicart').addEventListener('click', () => {
    el('mini-cart-drawer').classList.add('hidden');
    el('mini-cart-drawer').classList.remove('flex');
  });

  function performSearch(rawQuery) {
    const q = (rawQuery || '').trim();
    if (!q) { setPanelState('suggested', '', []); return; }
    const seq = ++searchSeq;
    setPanelState('loading', q, []);
    setTimeout(() => {
      if (seq !== searchSeq) return;
      const nq = normalizeVi(q);
      const matches = PRODUCTS.filter((p) => normalizeVi(p.name).includes(nq) || normalizeVi(p.category).includes(nq));
      if (matches.length > 0) setPanelState('results', q, matches);
      else setPanelState('empty', q, []);
    }, 300);
  }

  function openPanel() {
    isOpen = true;
    el('expandable-search-panel').classList.remove('hidden');
    el('header-search-trigger').setAttribute('aria-expanded', 'true');
    el('header-search-input').focus();
  }

  function closePanel(restoreFocus) {
    isOpen = false;
    if (el('hero-content')) el('hero-content').classList.remove('invisible');
    el('expandable-search-panel').classList.add('hidden');
    el('header-search-trigger').setAttribute('aria-expanded', 'false');
    if (restoreFocus) el('header-search-trigger').focus();
  }

  el('header-search-trigger').addEventListener('click', () => {
    if (isOpen) closePanel(true);
    else {
      el('header-search-input').value = '';
      setPanelState('suggested', '', []);
      openPanel();
    }
  });

  el('header-search-close').addEventListener('click', () => closePanel(true));

  el('header-search-clear').addEventListener('click', () => {
    el('header-search-input').value = '';
    setPanelState('suggested', '', []);
    el('header-search-input').focus();
  });

  el('header-search-input').addEventListener('input', (e) => {
    const val = e.target.value;
    if (debounceTimer) clearTimeout(debounceTimer);
    if (!val.trim()) { setPanelState('suggested', '', []); return; }
    debounceTimer = setTimeout(() => performSearch(val), 300);
  });

  el('header-search-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = el('header-search-input').value.trim();
      if (q) window.location.href = `../../pages/02-product-catalog/search-results.html?q=${encodeURIComponent(q)}`;
    }
  });

  document.querySelectorAll('.suggested-keyword-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kw = btn.getAttribute('data-keyword');
      el('header-search-input').value = kw;
      performSearch(kw);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closePanel(true);
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !el('header-search-wrapper').contains(e.target)) closePanel(false);
  });

  // Apply Initial Frame State
  if (INITIAL_STATE !== 'closed') {
    el('expandable-search-panel').classList.remove('hidden');
    el('header-search-trigger').setAttribute('aria-expanded', 'true');
    isOpen = true;
    el('header-search-input').value = INITIAL_QUERY;
    if (INITIAL_STATE === 'open') setPanelState('suggested', '', []);
    else if (INITIAL_STATE === 'loading') setPanelState('loading', INITIAL_QUERY, []);
    else if (INITIAL_STATE === 'one') setPanelState('results', INITIAL_QUERY, PRODUCTS.filter((p) => p.id === 'p8'));
    else if (INITIAL_STATE === 'multi') setPanelState('results', INITIAL_QUERY, PRODUCTS.slice(0, 6));
    else if (INITIAL_STATE === 'empty') setPanelState('empty', INITIAL_QUERY, []);
  }
})();
