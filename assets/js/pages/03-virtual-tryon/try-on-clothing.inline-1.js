(function () {
  const CLOTHING_CATALOG = [
    { id: 'blazer-linen', name: 'Áo Blazer Linen Dáng Suông', price: 2450000, audience: 'Nữ', type: 'Áo khoác', category: 'Áo Blazer', slot: 'top', slotLabel: 'Thân trên', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrBzLhBjWIK9Mwonq9kMQGVDUXit1nUkhscYkxJ1zQSKDaFeReBr7Hd2tt8gxRqvUuGkYpthIPUBqaVDBdwusYxmlWlOuXmhxnkEhUpxrtB-91NS3LssExbIghoj8FQc4Suh6ih-ZEw0jbI1z9rIgo6nTnmGiYSAMlPztSjTh7wDn2lBZmFlUBk5rF_o7jsLcLpd_BE6W8T9ewgGoqit4YfDrpZVURm66ZxEctzNNKiE9OeiusAG84cYtig2KP8', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g', colors: [{ name: 'Ngà', hex: '#EDE8DF' }, { name: 'Đen', hex: '#2B2B2B' }, { name: 'Be', hex: '#CBB99F' }] },
    { id: 'blouse-silk', name: 'Áo Kiểu Lụa Champagne', price: 1350000, audience: 'Nữ', type: 'Áo', category: 'Áo Sơ Mi & Kiểu', slot: 'top', slotLabel: 'Thân trên', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrCPvca00Se6yl7C_LNg6X3WhRnKPKG3BymZT08wLmt2XS05tRuurL-KraB6lFKJd4_29QR8SuD_e7UIETygDkEvYC4zDLHR1Lpj1GrvbXQ2lPuJyD6Lw1TjBYcP46Rt-jRKTJHXe5Rs09LiSl_YaW9I0mdGtv-ob1AsYoBCLeiPCHI4NEZAUZtnS_UOJ2e17PSBWxYJMvtEPxMamnuSzft_5o1pxOWlaNNjLg5yvl4vWrDt6UAYEdn2sQw89gQxJ15egxe4', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrCPvca00Se6yl7C_LNg6X3WhRnKPKG3BymZT08wLmt2XS05tRuurL-KraB6lFKJd4_29QR8SuD_e7UIETygDkEvYC4zDLHR1Lpj1GrvbXQ2lPuJyD6Lw1TjBYcP46Rt-jRKTJHXe5Rs09LiSl_YaW9I0mdGtv-ob1AsYoBCLeiPCHI4NEZAUZtnS_UOJ2e17PSBWxYJMvtEPxMamnuSzft_5o1pxOWlaNNjLg5yvl4vWrDt6UAYEdn2sQw89gQxJ15egxe4', colors: [{ name: 'Champagne', hex: '#E4D5C1' }, { name: 'Trắng Ngọc', hex: '#F7F5F0' }] },
    { id: 'knit-cashmere', name: 'Áo Len Cashmere Cổ Tròn', price: 1890000, audience: 'Nữ', type: 'Áo', category: 'Áo Len', slot: 'top', slotLabel: 'Thân trên', methods: ['image'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrDOWWDC8gRdJm-Xrk7mu8eBKIQIm_kCVyo5iqK2vqN1vNWC03SqVLjru19Z-ZIdC_pg20ywa_Ddh3Ve682sqqU_YRKAaU41A_2mWv42nv-FdsLUyUhuIp7yII8SBYptKoy5VWp7sY_v63s9v3eSq0ePvAZehiBe_h68OJv2l9h06D7AiHvtjhUtQ6KwgGMYv4PzZ8BQ5UVVSGy39w8oClOTGwqluY5Bj7isH0DiDsRyiT96v_pIFNpjyFz5LHeFVQ', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrDOWWDC8gRdJm-Xrk7mu8eBKIQIm_kCVyo5iqK2vqN1vNWC03SqVLjru19Z-ZIdC_pg20ywa_Ddh3Ve682sqqU_YRKAaU41A_2mWv42nv-FdsLUyUhuIp7yII8SBYptKoy5VWp7sY_v63s9v3eSq0ePvAZehiBe_h68OJv2l9h06D7AiHvtjhUtQ6KwgGMYv4PzZ8BQ5UVVSGy39w8oClOTGwqluY5Bj7isH0DiDsRyiT96v_pIFNpjyFz5LHeFVQ', colors: [{ name: 'Yến Mạch', hex: '#DFD7C8' }, { name: 'Nâu Ấm', hex: '#8A6F5A' }] },
    { id: 'trousers-wool', name: 'Quần Tây Len Ống Rộng', price: 1590000, audience: 'Nữ', type: 'Quần & Chân váy', category: 'Quần Tây', slot: 'bottom', slotLabel: 'Thân dưới', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrBQMYX6E0bCj5T-cMyGkq5k4wNzOvCp4FI_uI_-GvWcJQQezRImQTh9mOJL4S5ZY804ErqIvlRaaCo_3jp3imXKUUXgJYF_tPxpwL3CnMqaQKKZFySqTOhddRa1_MzR7AV-t96cXI91JuSZVkywisf04Rcz83aY9BDMrOJ1jdTI1jxXvaenFb7uXhZoWhzQPyxjF0ydfejTobrwh04QvKFGqVpwjlWLW0u6UuWroabAyVak6T58v5udQpN5fWaWuok', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g', colors: [{ name: 'Cát Sa Mạc', hex: '#C7B8A1' }, { name: 'Than Chì', hex: '#3D3F43' }] },
    { id: 'skirt-pleated', name: 'Chân Váy Xếp Ly Ngọc Trai', price: 1450000, audience: 'Nữ', type: 'Quần & Chân váy', category: 'Chân Váy', slot: 'bottom', slotLabel: 'Thân dưới', methods: ['image'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrAdR4l9IxlwEflXbbGzqSc37_O8RSi8t9e0IFyq3gne--QlFS6sMqp9CdsGmN3KodIzvIuSKijCGeO98i8ckG05IRa688RrYLiRYFQzfv3PinYwyg-MWVT0ZTf-7_70irJ-q4soMEOe34gSOTQRHa4vSFiDkcK2Wr3Js5YMJtmTLGb_fnOWzPoj9pkDyl6q_DxRhPrTzIipXrZYpA__DiUd8vyzcpg7dtEWmYpTlEsKEwKaf-RVMUGzlaY0xpnId538qA', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrAdR4l9IxlwEflXbbGzqSc37_O8RSi8t9e0IFyq3gne--QlFS6sMqp9CdsGmN3KodIzvIuSKijCGeO98i8ckG05IRa688RrYLiRYFQzfv3PinYwyg-MWVT0ZTf-7_70irJ-q4soMEOe34gSOTQRHa4vSFiDkcK2Wr3Js5YMJtmTLGb_fnOWzPoj9pkDyl6q_DxRhPrTzIipXrZYpA__DiUd8vyzcpg7dtEWmYpTlEsKEwKaf-RVMUGzlaY0xpnId538qA', colors: [{ name: 'Ngọc Trai', hex: '#EFECE6' }] },
    { id: 'dress-silk-midi', name: 'Đầm Lụa Midi Cổ V', price: 2890000, audience: 'Nữ', type: 'Đầm & Set bộ', category: 'Đầm Midi', slot: 'full_body', slotLabel: 'Nguyên bộ', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrCJNaDIFBT27N3Yz7vBPuc0l6Lqxn5BydPNrpd5GzpWlqCcoHroCM8mcprBMbxy6Id5KhdK2_Bfzzvr85m6kMUWHcv68KYCAJ0bpIVuxGjBiSX7SvZvHch4fkjKsLoRFxB0TEUKMuKQFeT7ny58gIdc3SOfYHytvVQPCs0hsGTLqzH0phwLMwL88mHhHtQIFam1oJwedYf8A_E81lxKSsTNDx-oXZDdgkFTd0E8-EtnKCcSJlOHhaVygf0nUZE491I', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrCJNaDIFBT27N3Yz7vBPuc0l6Lqxn5BydPNrpd5GzpWlqCcoHroCM8mcprBMbxy6Id5KhdK2_Bfzzvr85m6kMUWHcv68KYCAJ0bpIVuxGjBiSX7SvZvHch4fkjKsLoRFxB0TEUKMuKQFeT7ny58gIdc3SOfYHytvVQPCs0hsGTLqzH0phwLMwL88mHhHtQIFam1oJwedYf8A_E81lxKSsTNDx-oXZDdgkFTd0E8-EtnKCcSJlOHhaVygf0nUZE491I', colors: [{ name: 'Kem Lụa', hex: '#EADFD0' }, { name: 'Xanh Đá', hex: '#4B5B6E' }] },
    { id: 'suit-ivory', name: 'Bộ Suit Thanh Lịch Ngà', price: 3950000, audience: 'Nữ', type: 'Đầm & Set bộ', category: 'Bộ Suit', slot: 'full_body', slotLabel: 'Nguyên bộ', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g', colors: [{ name: 'Ngà', hex: '#EDE8DF' }] },
    { id: 'shirt-linen-men', name: 'Áo Sơ Mi Linen Cổ Đức', price: 1190000, audience: 'Nam', type: 'Áo', category: 'Áo Sơ Mi', slot: 'top', slotLabel: 'Thân trên', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrCRPqzX9QHvUTdA_i1eE-A4ak8EDCOAEEK0TTJmtNQqqpbA4ubGmNU1rYXzOWY0OVLqTFtDE6Bt5Bb8Of59ETe8qqJxIATSERJM5vT3Z2So1SST9ZH9LvT6_RpEZElaAaRFKekearaJF3CI0ipyaTu_1G-VOmtmX4RtvzpOa4cMQygmYA9DvyUNgvJKPz527SiZj2maklC2pQHpMLASrMjvs2nRuaDMhcvJsO3oBdlRaYW4hehov1r_3mVX8gooBw', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrCRPqzX9QHvUTdA_i1eE-A4ak8EDCOAEEK0TTJmtNQqqpbA4ubGmNU1rYXzOWY0OVLqTFtDE6Bt5Bb8Of59ETe8qqJxIATSERJM5vT3Z2So1SST9ZH9LvT6_RpEZElaAaRFKekearaJF3CI0ipyaTu_1G-VOmtmX4RtvzpOa4cMQygmYA9DvyUNgvJKPz527SiZj2maklC2pQHpMLASrMjvs2nRuaDMhcvJsO3oBdlRaYW4hehov1r_3mVX8gooBw', colors: [{ name: 'Trắng Tinh', hex: '#F9F9F9' }] },
    { id: 'jacket-unisex', name: 'Áo Khoác Unisex Charcoal', price: 2690000, audience: 'Unisex', type: 'Áo khoác', category: 'Áo Khoác Dáng Ngắn', slot: 'top', slotLabel: 'Thân trên', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrBL2y2fuy7ON8flRCOf3S4AfPALSZ3SV4BUbkaAtU99kPxptMstygmJDTOaFtSML55S2KgM_vZCPKu-RLeLNnjozoWFurhtqW0jklPe5NxzfZZziWDZIdi9SQu2opP2JBJwD0H0ZVU80Sd-zyKlspPeTp2FGq65gzOF3HBf0z_s49sdxcM8UnirliXzVyxxOYXgFqimxt4-CsNpYMWKiiUheSW-K4mJqQK5bJzfV0Q8X872znHVV0C8NqpTY0DSMWu3xc1Y', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBL2y2fuy7ON8flRCOf3S4AfPALSZ3SV4BUbkaAtU99kPxptMstygmJDTOaFtSML55S2KgM_vZCPKu-RLeLNnjozoWFurhtqW0jklPe5NxzfZZziWDZIdi9SQu2opP2JBJwD0H0ZVU80Sd-zyKlspPeTp2FGq65gzOF3HBf0z_s49sdxcM8UnirliXzVyxxOYXgFqimxt4-CsNpYMWKiiUheSW-K4mJqQK5bJzfV0Q8X872znHVV0C8NqpTY0DSMWu3xc1Y', colors: [{ name: 'Charcoal', hex: '#383A3F' }] }
  ];

  const JEWELRY_CATALOG = [
    { id: 'j-pearl-earrings', name: 'Hoa Tai Ngọc Trai Akoya', price: 1850000, type: 'Hoa tai', category: 'Hoa tai ngọc trai', slot: 'earrings', slotLabel: 'Hoa tai', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrA1kxYGVWcvvp09IE_e0t1mgznZmCE9Pp3b4eKvNDbCIGC-JRL-mf29JxtJ5mG2w4_rZ2zIDYAVMIMbsWFNL9KWMok_X0cT5VUKXoIwH6j8pgbxICB4JYZw8xYjwSSyWM866xhVZ99LkBZfJJx-ao5YM7vntV6DayxdvvuDV41ZzbstWa1_VrzKwe9rgoWKPXpmitSbGor3hoH2UOq1Lh0cVK7JWGHm4ci1FLqT49MAQzyNtsPqjRw-TJAlPX_T2zg', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrD5AdDRLVmAkafV0qCHHWFh77s5sDXnenHd0gSMmccXtJ4aW_bfLsbFjPqvKimC2sYCXEMOA6zm_W9BAZlsAA4UcP_G6ey26L7s8-xawNSg12EcX9kXebhsjqyGXMCxAdyak38diSKgM450QqJYz26OF8IW-df3GDZt1Or6nyh_PpGSF7Pl1QsS4-XlTZzfkVDhzFCiwkMGXmjfeUcUMTgEDeiAxxRPUYzqHMVy0mgizSApOP23Y9lPvExOMfWcGQQ', material: 'Vàng 18K' },
    { id: 'j-vine-earrings', name: 'Hoa Tai Dây Leo Ánh Kim', price: 2150000, type: 'Hoa tai', category: 'Hoa tai vàng', slot: 'earrings', slotLabel: 'Hoa tai', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrDvC8pj7MybgshqiaCih35AZCW01RvdZ07tdiqvItzv-i_8BFPVU9ojxVJ_YBcSyItx8s_b2NX_hUQgDANmH5PqiDtZ3XbzQECwShV6xTDoWdCBFeAU7r6Wvxp0bXDd7fRa_kWht2klvBd7Jpv20mos_LgAhpjdRWskAN7DB-_VrDr2fZ1RLZXuYUdu4je0q8hQQKuU3qwp70rv7CX9ptxhVMoO2uK9s9jX-UBeR2cE2iQUlzIqMyqrgItSoQ', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrD5AdDRLVmAkafV0qCHHWFh77s5sDXnenHd0gSMmccXtJ4aW_bfLsbFjPqvKimC2sYCXEMOA6zm_W9BAZlsAA4UcP_G6ey26L7s8-xawNSg12EcX9kXebhsjqyGXMCxAdyak38diSKgM450QqJYz26OF8IW-df3GDZt1Or6nyh_PpGSF7Pl1QsS4-XlTZzfkVDhzFCiwkMGXmjfeUcUMTgEDeiAxxRPUYzqHMVy0mgizSApOP23Y9lPvExOMfWcGQQ', material: 'Vàng 18K' },
    { id: 'j-minimal-pendant', name: 'Dây Chuyền Mặt Tròn Tối Giản', price: 2490000, type: 'Dây chuyền', category: 'Dây chuyền mảnh', slot: 'necklace', slotLabel: 'Dây chuyền', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrB1zozBoCzf7BLyZy28yn17pR7qs3JwECbR1NNAjjynYhfnnQZL4pkrJNVqGAMiB7H3xj8-1tyXZgfAY-OrNACvvVJ83aYKp-w8GT5Rw3B4goKI2LiWWdoa8j7STVAFGmMqSD-r8IvBBEIEfNMQUctE7y8HdsnZsrxt6ku3naVEjycMXGxPeXCpoUoBYWb0T4Jt_1n2G9TjoxEFEbzYwAF3xEdQWS9ltXbUWx5oaC6pWDcxmEPgh4DOENe75gUaskEM', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrB_oor0EmghArChDrRd9CzUiA9ZSCkC-c43XuHClqdWeoDTqyyzKGpFf0YoAesRRZSRnnGamQj2uWBjeDXbktaUPyN3NmCWdmWy3UmMrT-ZGAYig9ebWT9-opFDACVYplkvYdwkN-nBz5rdeF163OnDRnT0_kcpPx_7RzZCR-6H-q0q2_CSnPd87xXOA49n687EQR0TZH0MaONiJY_4--_EuJI7X9LS1gNETn17fcB0zJ-pIN_n6cD2gi0VBuT9', material: 'Vàng hồng' },
    { id: 'j-layer-necklace', name: 'Dây Chuyền Hai Tầng Lumina', price: 3250000, type: 'Dây chuyền', category: 'Dây chuyền tầng', slot: 'necklace', slotLabel: 'Dây chuyền', methods: ['image'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrAWZ2h7k6plmwZRzUFbxxN8Fycsin8E6f7G2jpDzNcrSykE-Atj_7wDRlaw9VjJRo_3nhPSiSwKAOW4TusqLTJyWYcNKEicCki4irkSjR168mWe7EiC-tm9dJxQYgCjpGbo4X9Y7QqltWw24YuNHRGIrE3qD-4gHdgmf8791UUJxTUWgCOdze_gJXWw7_A_Ti155Ms8JdKkHhc0hV5KFWVVDAd3Mger7pJZW98UMLBLF-D_5AgtlH7ii6GAcgE', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrB_oor0EmghArChDrRd9CzUiA9ZSCkC-c43XuHClqdWeoDTqyyzKGpFf0YoAesRRZSRnnGamQj2uWBjeDXbktaUPyN3NmCWdmWy3UmMrT-ZGAYig9ebWT9-opFDACVYplkvYdwkN-nBz5rdeF163OnDRnT0_kcpPx_7RzZCR-6H-q0q2_CSnPd87xXOA49n687EQR0TZH0MaONiJY_4--_EuJI7X9LS1gNETn17fcB0zJ-pIN_n6cD2gi0VBuT9', material: 'Vàng 18K' },
    { id: 'j-duo-rings', name: 'Bộ Nhẫn Đôi Solitaire', price: 2950000, type: 'Nhẫn', category: 'Nhẫn thời trang', slot: 'ring', slotLabel: 'Nhẫn', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrDmvblIEOqzG3jVQIkhzVdoJsv5fQkcTFfhH9LQg2zXovI4R_0U3OHw1ubPUY8TXLafrA-TuNq7EMS2FlIs4Tr6K0hKcGMpVTvvSgzbXgTcP7rniWpka1xrJ1i19uhJ-wQo2S4hjQwT-Azvkam8N51sToVXniePDH3lClcEgKgQBVzsi66eKcKiYsW48RQsSWGT6ISGZlz_OyUnSiIHWxy__vvMnFfyRjzZ_b6Hg72yC-aADU8vxuag4oXI', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrCz4Xxc4x3b33kpGQKNITkXvjL01JNTKby-nt-4n0WPQxl4DmGVOgBYsu_Fb2ir7AXBDsJQD-uDaUVuIXvzA4R1RSbE-pQMKdN-94_VNlTCc15AvfJJNQhawPkzP099FC9IpOU1hLlbIQzR0lkj5DRE14RuVORB_IbJTEV-6Ya1-c-8Wag6EoceqjI6a8NRQy9LYo3_uxTtcWXi854XhrBQfbhA9Xh_MFXzjA6l3KvWPBNh72DQTptTuOAO5SGi6kB6', material: 'Vàng trắng' },
    { id: 'j-gold-cuff', name: 'Vòng Tay Bản Vàng Điêu Khắc', price: 3690000, type: 'Vòng tay & Lắc tay', category: 'Vòng tay bản', slot: 'bracelet', slotLabel: 'Vòng tay', methods: ['image', 'camera'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrDGjFfBBFMYa-n48gi7s-q7QcFgHiBfIz8UR4gQnVlZ6qCNcaqpkK8Rv1u9h4j596xf2rXeg8h1llEvxu52OFXe6rhIOcJ6npKE5P6Xo9R9LAmWzMytHtM_rC34TYbyeIj4SkvTvtf65L03t7nMzVZfkGXpk73XsXFXK1JVrA3EuPMEuXe-HpHCNZ_XorNRPIcPt6OLMyCLx9L75ernvQ6rlw2K71bVoGoli6OtD8-DKUGhkJAfkBGSdqbG', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBTS6vDsLuS6230FHth0OpdPBqRPzXnN420MCf56tnJE72EgQ4l0U8Qo7yRoJ6fTzXfSx_5AT_QR6q_o6h78aF4ek1ijBPgOiUtbnDhU2mFc7OlH-6PC4C22FJ4pvddAwdS62xLwJ7IwOm8RDl_6_JrIs5DP2Y-N2bjRPKDqxGy0IpEBN-hS-73ejtkZrlINLn0F7QBx6QMonppFWhYEer1kJsgcH7Q5ZQAwanCb90onAHDg3xnfGogUy_FdB2ESL8Q', material: 'Vàng 18K' },
    { id: 'j-diamond-bangle', name: 'Lắc Tay Đính Đá Thanh Mảnh', price: 4150000, type: 'Vòng tay & Lắc tay', category: 'Lắc tay mảnh', slot: 'bracelet', slotLabel: 'Vòng tay', methods: ['image'], thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrAZZksb3IXs4VeMxuzaKWhxoZM_6aIIAWg5t-yibTtTjbheadpC5nI5ieIsdJKhewIaEr2ZBw-SHW9KZTIceaVHQzBIpAj_fFdsbEpK6NmhEvq3bxHyEnwSP185tNioYUuUcGcvvaKyRE_qkdlLkRRPFNS68g5wd15-8pJwbvcluySxWLaOFMt7YxBVd108b-eUaTFauUKkcfi60j8_J6LxMEXt7UmbT_qoZruUbMLV9fWO1ZxG920kas-F5Q', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBTS6vDsLuS6230FHth0OpdPBqRPzXnN420MCf56tnJE72EgQ4l0U8Qo7yRoJ6fTzXfSx_5AT_QR6q_o6h78aF4ek1ijBPgOiUtbnDhU2mFc7OlH-6PC4C22FJ4pvddAwdS62xLwJ7IwOm8RDl_6_JrIs5DP2Y-N2bjRPKDqxGy0IpEBN-hS-73ejtkZrlINLn0F7QBx6QMonppFWhYEer1kJsgcH7Q5ZQAwanCb90onAHDg3xnfGogUy_FdB2ESL8Q', material: 'Bạc 925' }
  ];

  const SAMPLES = [
    { name: 'nguoi-mau-huna-01.jpg', src: 'https://lh3.googleusercontent.com/aida/ALJJyrBhY4yivTzyI5jPGa-8uLL5u2mTNwgonflv0jnyE6_fOuVEPgqDnDtzKuh31XjR8f-D9Q6Cf8RLfnE9faq1zR8_pVycs30fBtQIA9GfhO4UXVcr9a9lU2b4X3TjD9xMwzweBt5uudO6CAj-yxSXHgjY8Uf5n1qlZUeRvjQgndpcqRHIubB-lW5thAnM4EYEsZkR9gwnnfCmqg27mPrMG2WI5tXcRpg6a1g-wMO2loyct0d2UKDKcaNMYM10JZixsA' },
    { name: 'nguoi-mau-huna-02.jpg', src: 'https://lh3.googleusercontent.com/aida/ALJJyrBCE48bnb4c5R81aoA1F-V6AWT-ZCdJ1yjFN3VzW0Gz8C7MAeElcFlnaTc6eQU9soPC-caG8dT3K4LxIMwAmeBCZHiMe0mQt1xgE7mz13hxEr7W1zMY-_8e6piC4m3mDIpFNDlIdEb10ujT3C7R7e8nEjjGP4HRfdyz1GRf7G5jQhb_82-1wineBnnH69qifhvjaVaT7_GCHWj6i3R6o8wefeGn_DkV3zv-XLaSPzBfbSJcXk8bKNiRB4aFuTU1m56Ohw' }
  ];

  let state = {
    tryonType: 'clothing', // 'clothing' | 'jewelry' | 'combo'
    method: 'image', // 'image' | 'camera'
    sampleIdx: 0,
    hasPhoto: true,
    cameraActive: false,
    workspaceState: 'uploaded',
    resultTab: 'result',
    selectedColor: 'Ngà',
    selectedSize: 'M',
    selectedClothing: [
      { id: 'blazer-linen', name: 'Áo Blazer Linen Dáng Suông', price: 2450000, slot: 'top', slotLabel: 'Thân trên', color: 'Ngà', size: 'M', thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrBzLhBjWIK9Mwonq9kMQGVDUXit1nUkhscYkxJ1zQSKDaFeReBr7Hd2tt8gxRqvUuGkYpthIPUBqaVDBdwusYxmlWlOuXmhxnkEhUpxrtB-91NS3LssExbIghoj8FQc4Suh6ih-ZEw0jbI1z9rIgo6nTnmGiYSAMlPztSjTh7wDn2lBZmFlUBk5rF_o7jsLcLpd_BE6W8T9ewgGoqit4YfDrpZVURm66ZxEctzNNKiE9OeiusAG84cYtig2KP8', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g', kind: 'clothing' },
      { id: 'trousers-wool', name: 'Quần Tây Len Ống Rộng', price: 1590000, slot: 'bottom', slotLabel: 'Thân dưới', color: 'Cát Sa Mạc', size: 'M', thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrBQMYX6E0bCj5T-cMyGkq5k4wNzOvCp4FI_uI_-GvWcJQQezRImQTh9mOJL4S5ZY804ErqIvlRaaCo_3jp3imXKUUXgJYF_tPxpwL3CnMqaQKKZFySqTOhddRa1_MzR7AV-t96cXI91JuSZVkywisf04Rcz83aY9BDMrOJ1jdTI1jxXvaenFb7uXhZoWhzQPyxjF0ydfejTobrwh04QvKFGqVpwjlWLW0u6UuWroabAyVak6T58v5udQpN5fWaWuok', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g', kind: 'clothing' }
    ],
    selectedJewelry: [
      { id: 'j-pearl-earrings', name: 'Hoa Tai Ngọc Trai Akoya', price: 1850000, slot: 'earrings', slotLabel: 'Hoa tai', color: 'Vàng 18K', size: 'Freesize', thumb: 'https://lh3.googleusercontent.com/aida/ALJJyrA1kxYGVWcvvp09IE_e0t1mgznZmCE9Pp3b4eKvNDbCIGC-JRL-mf29JxtJ5mG2w4_rZ2zIDYAVMIMbsWFNL9KWMok_X0cT5VUKXoIwH6j8pgbxICB4JYZw8xYjwSSyWM866xhVZ99LkBZfJJx-ao5YM7vntV6DayxdvvuDV41ZzbstWa1_VrzKwe9rgoWKPXpmitSbGor3hoH2UOq1Lh0cVK7JWGHm4ci1FLqT49MAQzyNtsPqjRw-TJAlPX_T2zg', resultImg: 'https://lh3.googleusercontent.com/aida/ALJJyrD5AdDRLVmAkafV0qCHHWFh77s5sDXnenHd0gSMmccXtJ4aW_bfLsbFjPqvKimC2sYCXEMOA6zm_W9BAZlsAA4UcP_G6ey26L7s8-xawNSg12EcX9kXebhsjqyGXMCxAdyak38diSKgM450QqJYz26OF8IW-df3GDZt1Or6nyh_PpGSF7Pl1QsS4-XlTZzfkVDhzFCiwkMGXmjfeUcUMTgEDeiAxxRPUYzqHMVy0mgizSApOP23Y9lPvExOMfWcGQQ', kind: 'jewelry' }
    ]
  };

  const el = (id) => document.getElementById(id);
  const formatVND = (n) => n.toLocaleString('vi-VN') + 'đ';

  let toastTimer = null;
  function showToast(msg) {
    const toast = el('studio-toast');
    const text = el('studio-toast-text');
    if (!toast || !text) return;
    text.textContent = msg;
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('flex');
    }, 2600);
  }

  // Active items helper
  function getActiveItems() {
    if (state.tryonType === 'clothing') return state.selectedClothing;
    if (state.tryonType === 'jewelry') return state.selectedJewelry;
    return [...state.selectedClothing, ...state.selectedJewelry];
  }

  // L1 Tab Switcher
  function switchTryonType(newType, fromDeepLink) {
    if (state.tryonType === newType && !fromDeepLink) return;
    const prevType = state.tryonType;
    state.tryonType = newType;

    document.querySelectorAll('.l1-tab').forEach((t) => {
      const isMatch = t.getAttribute('data-tryon-type') === newType;
      t.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      t.classList.toggle('border-light-primary', isMatch);
      t.classList.toggle('text-light-on-surface', isMatch);
      t.classList.toggle('font-semibold', isMatch);
      t.classList.toggle('border-transparent', !isMatch);
      t.classList.toggle('text-light-on-surface-variant', !isMatch);
      t.classList.toggle('font-medium', !isMatch);
      const ic = t.querySelector('.material-symbols-outlined');
      if (ic) ic.classList.toggle('text-light-primary-container', isMatch);
    });

    // Stop camera on tab switch if active
    let noticeMsg = '';
    if (state.cameraActive) {
      state.cameraActive = false;
      el('btn-toggle-camera-text').textContent = 'Bật Camera';
      el('btn-capture-frame').disabled = true;
      noticeMsg = 'Camera đã tự động tạm dừng khi chuyển loại thử ảo.';
    }

    // Never show old result as new result
    if (state.workspaceState === 'result') {
      state.workspaceState = state.method === 'camera' ? 'camera' : (state.hasPhoto ? 'uploaded' : 'empty');
      noticeMsg = noticeMsg || 'Đã chuyển loại thử ảo — nhấn Bắt đầu thử ảo để tạo kết quả mới.';
    }

    if (noticeMsg && !fromDeepLink) {
      el('tab-switch-notice-text').textContent = noticeMsg;
      el('tab-switch-notice').classList.remove('hidden');
      el('tab-switch-notice').classList.add('flex');
    } else {
      el('tab-switch-notice').classList.add('hidden');
    }

    // Show/Hide selector groups & Accordions
    const cGroup = el('clothing-selector-group');
    const jGroup = el('jewelry-selector-group');
    const accBtnC = el('acc-btn-clothing');
    const accBtnJ = el('acc-btn-jewelry');
    const accBodyC = el('acc-body-clothing');
    const accBodyJ = el('acc-body-jewelry');

    if (newType === 'clothing') {
      el('selection-panel-title').textContent = '3. Lựa chọn trang phục';
      el('selected-list-title').textContent = '4. Trang phục đã chọn';
      el('config-panel-subtitle').textContent = 'Chọn phương thức, tải ảnh cá nhân và phối trang phục yêu thích.';
      cGroup.classList.remove('hidden'); cGroup.classList.add('flex');
      jGroup.classList.add('hidden'); jGroup.classList.remove('flex');
      accBtnC.classList.add('hidden'); accBtnJ.classList.add('hidden');
      accBodyC.classList.remove('hidden');
    } else if (newType === 'jewelry') {
      el('selection-panel-title').textContent = '3. Lựa chọn trang sức';
      el('selected-list-title').textContent = '4. Trang sức đã chọn';
      el('config-panel-subtitle').textContent = 'Chọn phương thức, tải ảnh chân dung và thử trang sức tinh xảo.';
      cGroup.classList.add('hidden'); cGroup.classList.remove('flex');
      jGroup.classList.remove('hidden'); jGroup.classList.add('flex');
      accBtnC.classList.add('hidden'); accBtnJ.classList.add('hidden');
      accBodyJ.classList.remove('hidden');
    } else {
      el('selection-panel-title').textContent = '3. Lựa chọn sản phẩm kết hợp';
      el('selected-list-title').textContent = '4. Sản phẩm đã chọn';
      el('config-panel-subtitle').textContent = 'Phối hợp đồng thời trang phục và trang sức trên cùng khung hình.';
      cGroup.classList.remove('hidden'); cGroup.classList.add('flex');
      jGroup.classList.remove('hidden'); jGroup.classList.add('flex');
      accBtnC.classList.remove('hidden'); accBtnC.classList.add('flex');
      accBtnJ.classList.remove('hidden'); accBtnJ.classList.add('flex');
      accBodyC.classList.remove('hidden');
      accBodyJ.classList.add('hidden');
    }

    renderSelectedItems();
    renderWorkspace();
  }

  document.querySelectorAll('.l1-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTryonType(tab.getAttribute('data-tryon-type')));
  });

  // Accordion toggles in Combo mode
  el('acc-btn-clothing').addEventListener('click', () => {
    const body = el('acc-body-clothing');
    const expanded = !body.classList.contains('hidden');
    body.classList.toggle('hidden', expanded);
    el('acc-btn-clothing').setAttribute('aria-expanded', String(!expanded));
    el('acc-btn-clothing').querySelector('.acc-chevron').textContent = expanded ? 'expand_more' : 'expand_less';
  });
  el('acc-btn-jewelry').addEventListener('click', () => {
    const body = el('acc-body-jewelry');
    const expanded = !body.classList.contains('hidden');
    body.classList.toggle('hidden', expanded);
    el('acc-btn-jewelry').setAttribute('aria-expanded', String(!expanded));
    el('acc-btn-jewelry').querySelector('.acc-chevron').textContent = expanded ? 'expand_more' : 'expand_less';
  });

  // Clothing Cascading + Search
  function getClothingPool() {
    const q = (el('search-clothing').value || '').trim().toLowerCase();
    return CLOTHING_CATALOG.filter((p) => p.methods.includes(state.method) && (!q || p.name.toLowerCase().includes(q)));
  }
  function populateClothingTypes() {
    const audience = el('select-audience').value;
    const pool = getClothingPool().filter((p) => p.audience === audience);
    const types = [...new Set(pool.map((p) => p.type))];
    el('select-type').innerHTML = types.length ? types.map((t) => `<option value="${t}">${t}</option>`).join('') : '<option value="">Không có sản phẩm phù hợp</option>';
    populateClothingCategories();
  }
  function populateClothingCategories() {
    const audience = el('select-audience').value;
    const type = el('select-type').value;
    const pool = getClothingPool().filter((p) => p.audience === audience && p.type === type);
    const cats = [...new Set(pool.map((p) => p.category))];
    el('select-category').innerHTML = cats.length ? cats.map((c) => `<option value="${c}">${c}</option>`).join('') : '<option value="">—</option>';
    populateClothingProducts();
  }
  function populateClothingProducts() {
    const audience = el('select-audience').value;
    const type = el('select-type').value;
    const cat = el('select-category').value;
    const pool = getClothingPool().filter((p) => p.audience === audience && p.type === type && p.category === cat);
    el('select-product').innerHTML = pool.length ? pool.map((p) => `<option value="${p.id}">${p.name}</option>`).join('') : '<option value="">Không tìm thấy</option>';
    updateClothingPreview();
  }
  function updateClothingPreview() {
    const prod = CLOTHING_CATALOG.find((p) => p.id === el('select-product').value);
    if (!prod) return;
    el('picker-product-thumb').src = prod.thumb;
    el('picker-product-name').textContent = prod.name;
    el('picker-product-price').textContent = formatVND(prod.price);
    el('picker-product-slot-label').textContent = prod.slotLabel;
    state.selectedColor = prod.colors[0].name;
    el('picker-color-name').textContent = state.selectedColor;
    el('picker-color-swatches').innerHTML = prod.colors.map((c, idx) => `
      <button type="button" data-color="${c.name}" aria-label="Màu ${c.name}" class="swatch-btn w-5 h-5 rounded-full border ${idx === 0 ? 'border-light-primary ring-2 ring-light-primary ring-offset-1' : 'border-light-outline-variant'}" style="background-color: ${c.hex};"></button>
    `).join('');
    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedColor = btn.getAttribute('data-color');
        el('picker-color-name').textContent = state.selectedColor;
        document.querySelectorAll('.swatch-btn').forEach((b) => { b.classList.remove('border-light-primary', 'ring-2', 'ring-light-primary', 'ring-offset-1'); b.classList.add('border-light-outline-variant'); });
        btn.classList.add('border-light-primary', 'ring-2', 'ring-light-primary', 'ring-offset-1');
      });
    });
  }

  // Jewelry Cascading + Search
  function getJewelryPool() {
    const q = (el('search-jewelry').value || '').trim().toLowerCase();
    return JEWELRY_CATALOG.filter((p) => p.methods.includes(state.method) && (!q || p.name.toLowerCase().includes(q)));
  }
  function populateJewelryTypes() {
    const pool = getJewelryPool();
    const types = [...new Set(pool.map((p) => p.type))];
    el('select-j-type').innerHTML = types.length ? types.map((t) => `<option value="${t}">${t}</option>`).join('') : '<option value="">Không có sản phẩm</option>';
    populateJewelryCategories();
  }
  function populateJewelryCategories() {
    const type = el('select-j-type').value;
    const pool = getJewelryPool().filter((p) => p.type === type);
    const cats = [...new Set(pool.map((p) => p.category))];
    el('select-j-category').innerHTML = cats.length ? cats.map((c) => `<option value="${c}">${c}</option>`).join('') : '<option value="">—</option>';
    populateJewelryProducts();
  }
  function populateJewelryProducts() {
    const type = el('select-j-type').value;
    const cat = el('select-j-category').value;
    const pool = getJewelryPool().filter((p) => p.type === type && p.category === cat);
    el('select-j-product').innerHTML = pool.length ? pool.map((p) => `<option value="${p.id}">${p.name}</option>`).join('') : '<option value="">Không tìm thấy</option>';
    updateJewelryPreview();
  }
  function updateJewelryPreview() {
    const prod = JEWELRY_CATALOG.find((p) => p.id === el('select-j-product').value);
    if (!prod) return;
    el('picker-j-thumb').src = prod.thumb;
    el('picker-j-name').textContent = prod.name;
    el('picker-j-price').textContent = formatVND(prod.price);
    el('picker-j-slot-label').textContent = prod.slotLabel;
  }

  // Render Selected Items
  function renderSelectedItems() {
    const shared = HunaProto.getState();
    shared.tryonSelection = { tryonType: state.tryonType, selectedClothing: state.selectedClothing, selectedJewelry: state.selectedJewelry };
    HunaProto.saveState(shared);
    const items = getActiveItems();
    const listEl = el('selected-items-list');
    const modePill = el('tryon-mode-pill');

    if (items.length === 0) {
      modePill.textContent = 'Chưa chọn sản phẩm';
      listEl.innerHTML = `<p class="font-body text-body-sm text-light-on-surface-variant py-unit-sm" data-design-text-token="body-sm">Chưa có sản phẩm nào được chọn. Hãy chọn sản phẩm ở mục trên.</p>`;
      el('uploaded-overlay-text').textContent = 'Vui lòng chọn ít nhất 1 sản phẩm ở cột trái';
      return;
    }

    if (state.tryonType === 'combo') {
      modePill.textContent = 'Thử kết hợp';
    } else if (state.tryonType === 'jewelry') {
      modePill.textContent = items.length > 1 ? 'Phối nhiều trang sức' : `Thử ${items[0].slotLabel.toLowerCase()}`;
    } else {
      const hasFull = items.some((g) => g.slot === 'full_body');
      modePill.textContent = hasFull ? 'Thử toàn thân' : (items.length > 1 ? 'Phối nhiều món' : (items[0].slot === 'top' ? 'Thử phần thân trên' : 'Thử phần thân dưới'));
    }

    listEl.innerHTML = items.map((item) => `
      <div class="flex items-center justify-between gap-unit-sm p-unit-sm rounded-xs border border-light-outline-variant bg-light-background">
        <div class="flex items-center gap-unit-sm min-w-0">
          <img src="${item.thumb}" alt="${item.name}" class="w-11 h-14 object-cover rounded-xs bg-light-surface-container shrink-0">
          <div class="flex flex-col min-w-0">
            <span class="font-body text-body-sm font-semibold text-light-on-surface truncate" data-design-text-token="body-sm">${item.name}</span>
            <span class="font-body text-label-sm text-light-on-surface-variant" data-design-text-token="label-sm">${item.color} · ${item.size} · ${item.slotLabel}</span>
            <span class="font-body text-label-md font-semibold text-light-on-surface tabular-nums" data-design-text-token="label-md">${formatVND(item.price)}</span>
          </div>
        </div>
        <button type="button" data-remove-id="${item.id}" data-remove-kind="${item.kind}" class="btn-remove-item p-unit-xs text-light-on-surface-variant hover:text-light-error transition-colors" aria-label="Bỏ chọn ${item.name}">
          <span class="material-symbols-outlined text-title-sm" aria-hidden="true">close</span>
        </button>
      </div>
    `).join('');

    document.querySelectorAll('.btn-remove-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remove-id');
        const kind = btn.getAttribute('data-remove-kind');
        if (kind === 'clothing') state.selectedClothing = state.selectedClothing.filter((g) => g.id !== id);
        else state.selectedJewelry = state.selectedJewelry.filter((g) => g.id !== id);
        renderSelectedItems();
      });
    });

    el('uploaded-overlay-text').textContent = `Đã sẵn sàng ${items.length} sản phẩm để thử ảo`;
  }

  // Workspace Renderer
  function renderWorkspace() {
    const heading = el('workspace-heading');
    const badge = el('workspace-status-badge');
    const tabs = el('result-view-tabs');
    const actionsBar = el('result-actions-bar');

    ['state-empty', 'state-uploaded', 'state-processing', 'state-result', 'state-camera', 'state-error'].forEach((id) => {
      el(id).classList.add('hidden');
      el(id).classList.remove('flex');
    });
    tabs.classList.add('hidden'); tabs.classList.remove('flex');
    actionsBar.classList.add('hidden'); actionsBar.classList.remove('flex');

    if (state.workspaceState === 'empty') {
      heading.textContent = 'Xem trước'; badge.textContent = 'Chưa có ảnh';
      el('state-empty').classList.remove('hidden'); el('state-empty').classList.add('flex');
    } else if (state.workspaceState === 'uploaded') {
      heading.textContent = 'Xem trước'; badge.textContent = 'Sẵn sàng thử ảo';
      el('state-uploaded').classList.remove('hidden'); el('state-uploaded').classList.add('flex');
    } else if (state.workspaceState === 'processing') {
      heading.textContent = 'Đang xử lý'; badge.textContent = 'AI đang tạo kết quả';
      el('state-uploaded').classList.remove('hidden'); el('state-uploaded').classList.add('flex');
      el('state-processing').classList.remove('hidden'); el('state-processing').classList.add('flex');
    } else if (state.workspaceState === 'result') {
      heading.textContent = 'Kết quả thử ảo'; badge.textContent = 'Hoàn tất';
      el('state-result').classList.remove('hidden');
      tabs.classList.remove('hidden'); tabs.classList.add('flex');
      actionsBar.classList.remove('hidden'); actionsBar.classList.add('flex');
      renderResultTabView();
      renderResultShoppingItems();
    } else if (state.workspaceState === 'camera') {
      heading.textContent = 'Camera trực tiếp'; badge.textContent = state.cameraActive ? 'Đang phát trực tiếp' : 'Camera đang tắt';
      if (state.cameraActive) { el('state-camera').classList.remove('hidden'); el('state-camera').classList.add('flex'); }
      else { el('state-empty').classList.remove('hidden'); el('state-empty').classList.add('flex'); }
    } else if (state.workspaceState === 'error') {
      heading.textContent = 'Xem trước'; badge.textContent = 'Lỗi xử lý';
      el('state-error').classList.remove('hidden'); el('state-error').classList.add('flex');
    }
  }

  function renderResultTabView() {
    const items = getActiveItems();
    const aiSrc = state.tryonType === 'combo'
      ? 'https://lh3.googleusercontent.com/aida/ALJJyrB_oor0EmghArChDrRd9CzUiA9ZSCkC-c43XuHClqdWeoDTqyyzKGpFf0YoAesRRZSRnnGamQj2uWBjeDXbktaUPyN3NmCWdmWy3UmMrT-ZGAYig9ebWT9-opFDACVYplkvYdwkN-nBz5rdeF163OnDRnT0_kcpPx_7RzZCR-6H-q0q2_CSnPd87xXOA49n687EQR0TZH0MaONiJY_4--_EuJI7X9LS1gNETn17fcB0zJ-pIN_n6cD2gi0VBuT9'
      : (items[0] ? items[0].resultImg : 'https://lh3.googleusercontent.com/aida/ALJJyrBSFipJK1pYWS8A6E0OreG9Jsls_8x3LtohdKBnJYiqdQq_vMnrbwDl_-4cxDgA9bem3TeZuOpHTAfbwCD_eeS4_QeIBtJLOclZyhPkXh-FB22hvieke4_vSNVXGv_54xSZQAAhv6bLJn2hKyATzb-siRRpzYJRagjexJkPENZYwFbEtXc7UhsVr7t4YI-iPPEJQAsMAHwMJ6x3gpyjziRCV60r3jEasBcEOBqSYCu1zXApeMAKW3iu5dcy-g');
    const origSrc = SAMPLES[state.sampleIdx].src;
    el('compare-after-img').src = aiSrc;
    el('compare-before-img').src = origSrc;
    el('zoom-modal-img').src = state.resultTab === 'original' ? origSrc : aiSrc;

    ['tab-view-result', 'tab-view-original', 'tab-view-compare'].forEach((tid) => {
      el(tid).classList.remove('bg-light-background', 'text-light-on-surface', 'shadow-sm');
      el(tid).classList.add('text-light-on-surface-variant');
    });

    if (state.resultTab === 'compare') {
      el('preview-result-img').classList.add('hidden');
      el('compare-container').classList.remove('hidden');
      el('tab-view-compare').classList.add('bg-light-background', 'text-light-on-surface', 'shadow-sm');
    } else {
      el('compare-container').classList.add('hidden');
      el('preview-result-img').classList.remove('hidden');
      el('preview-result-img').src = state.resultTab === 'original' ? origSrc : aiSrc;
      const activeId = state.resultTab === 'original' ? 'tab-view-original' : 'tab-view-result';
      el(activeId).classList.add('bg-light-background', 'text-light-on-surface', 'shadow-sm');
    }
  }

  function renderResultShoppingItems() {
    const items = getActiveItems();
    el('result-shopping-items').innerHTML = items.map((item) => `
      <div class="flex flex-wrap items-center justify-between gap-unit-sm p-unit-sm rounded-xs bg-light-background border border-light-outline-variant">
        <div class="flex items-center gap-unit-sm min-w-0">
          <img src="${item.thumb}" alt="${item.name}" class="w-10 h-12 object-cover rounded-xs shrink-0">
          <div class="flex flex-col min-w-0">
            <span class="font-body text-body-sm font-semibold text-light-on-surface truncate" data-design-text-token="body-sm">${item.name}</span>
            <span class="font-body text-label-sm text-light-on-surface-variant tabular-nums" data-design-text-token="label-sm">${item.color} · ${item.size} · ${formatVND(item.price)}</span>
          </div>
        </div>
        <div class="flex items-center gap-unit-sm shrink-0">
          <a href="../../pages/02-product-catalog/product-detail-clothing.html" class="font-body text-label-md font-semibold text-light-on-surface-variant hover:text-light-primary-container underline underline-offset-4">
            <span data-design-text-token="label-md">Xem chi tiết</span>
          </a>
          <button type="button" data-cart-name="${item.name}" class="btn-add-single-cart inline-flex items-center gap-unit-xs border border-light-primary text-light-on-surface hover:bg-light-primary hover:text-light-on-primary px-unit-sm py-unit-xs rounded-xs font-body text-label-md font-semibold transition-colors duration-state-change">
            <span data-design-text-token="label-md">Thêm vào giỏ</span>
          </button>
        </div>
      </div>
    `).join('');
    document.querySelectorAll('.btn-add-single-cart').forEach((btn) => {
      btn.addEventListener('click', () => addStudioItems(getActiveItems().filter(p => p.name === btn.getAttribute('data-cart-name'))));
    });
  }

  // L2 Method Tabs
  function switchMethod(method) {
    state.method = method;
    document.querySelectorAll('.method-tab').forEach((t) => {
      const active = t.getAttribute('data-method') === method;
      t.setAttribute('aria-selected', String(active));
      t.classList.toggle('border-light-primary', active);
      t.classList.toggle('bg-light-surface-container', active);
      t.classList.toggle('text-light-on-surface', active);
      t.classList.toggle('border-light-outline-variant', !active);
      t.classList.toggle('bg-light-background', !active);
      t.classList.toggle('text-light-on-surface-variant', !active);
    });

    if (method === 'image') {
      el('input-source-label').textContent = '2. Hình ảnh cá nhân';
      el('method-support-note').textContent = 'Hỗ trợ ảnh toàn thân & bán thân';
      el('catalog-filter-badge').textContent = 'Đang lọc theo: Hình ảnh';
      el('camera-controls-box').classList.add('hidden');
      if (state.hasPhoto) {
        el('upload-filled-box').classList.remove('hidden'); el('upload-filled-box').classList.add('flex');
        el('upload-empty-box').classList.add('hidden');
        state.workspaceState = 'uploaded';
      } else {
        el('upload-empty-box').classList.remove('hidden'); el('upload-empty-box').classList.add('flex');
        el('upload-filled-box').classList.add('hidden');
        state.workspaceState = 'empty';
      }
    } else {
      el('input-source-label').textContent = '2. Điều khiển Camera';
      el('method-support-note').textContent = 'Thử trực tiếp theo thời gian thực';
      el('catalog-filter-badge').textContent = 'Đang lọc theo: Camera trực tiếp';
      el('upload-empty-box').classList.add('hidden');
      el('upload-filled-box').classList.add('hidden');
      el('camera-controls-box').classList.remove('hidden'); el('camera-controls-box').classList.add('flex');
      state.workspaceState = 'camera';
    }
    populateClothingTypes();
    populateJewelryTypes();
    renderWorkspace();
  }
  document.querySelectorAll('.method-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchMethod(tab.getAttribute('data-method')));
  });

  // Photo / Sample / Camera Handlers
  function applyPhoto(idx) {
    state.sampleIdx = idx; state.hasPhoto = true;
    const s = SAMPLES[idx];
    el('uploaded-thumb').src = s.src; el('uploaded-filename').textContent = s.name; el('preview-uploaded-img').src = s.src;
    el('upload-empty-box').classList.add('hidden');
    el('upload-filled-box').classList.remove('hidden'); el('upload-filled-box').classList.add('flex');
    state.workspaceState = 'uploaded';
    renderWorkspace();
  }
  el('btn-choose-photo').addEventListener('click', () => el('hidden-file-input').click());
  el('btn-change-photo').addEventListener('click', () => el('hidden-file-input').click());
  el('hidden-file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 10*1024*1024) { state.workspaceState='error'; renderWorkspace(); showToast('Chọn ảnh JPG, PNG, WebP dưới 10MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => { SAMPLES.push({ src: reader.result, name: file.name }); applyPhoto(SAMPLES.length-1); };
    reader.onerror = () => { state.workspaceState='error'; renderWorkspace(); };
    reader.readAsDataURL(file);
  });
  el('btn-use-sample-empty').addEventListener('click', () => applyPhoto(0));
  el('btn-switch-sample').addEventListener('click', () => applyPhoto((state.sampleIdx + 1) % SAMPLES.length));
  el('btn-remove-photo').addEventListener('click', () => {
    state.hasPhoto = false;
    el('upload-filled-box').classList.add('hidden');
    el('upload-empty-box').classList.remove('hidden'); el('upload-empty-box').classList.add('flex');
    state.workspaceState = 'empty';
    renderWorkspace();
  });
  el('btn-toggle-camera').addEventListener('click', () => {
    state.cameraActive = !state.cameraActive;
    el('btn-toggle-camera-text').textContent = state.cameraActive ? 'Tạm dừng Camera' : 'Bật Camera';
    el('btn-capture-frame').disabled = !state.cameraActive;
    renderWorkspace();
  });
  el('btn-capture-frame').addEventListener('click', () => showToast('Đã chụp khung hình từ Camera để thử ảo!'));
  el('btn-simulate-error').addEventListener('click', () => { state.workspaceState = 'error'; renderWorkspace(); });
  el('btn-error-retry').addEventListener('click', () => applyPhoto(0));

  // Search & Cascading Listeners
  el('search-clothing').addEventListener('input', populateClothingTypes);
  el('select-audience').addEventListener('change', populateClothingTypes);
  el('select-type').addEventListener('change', populateClothingCategories);
  el('select-category').addEventListener('change', populateClothingProducts);
  el('select-product').addEventListener('change', updateClothingPreview);

  el('search-jewelry').addEventListener('input', populateJewelryTypes);
  el('select-j-type').addEventListener('change', populateJewelryCategories);
  el('select-j-category').addEventListener('change', populateJewelryProducts);
  el('select-j-product').addEventListener('change', updateJewelryPreview);

  document.querySelectorAll('.size-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.selectedSize = chip.getAttribute('data-size');
      document.querySelectorAll('.size-chip').forEach((c) => { c.classList.remove('border-light-primary', 'bg-light-surface-container', 'font-semibold'); c.classList.add('border-light-outline-variant', 'bg-light-background'); });
      chip.classList.add('border-light-primary', 'bg-light-surface-container', 'font-semibold');
    });
  });

  // Add Clothing with Conflict Rules
  el('btn-add-garment').addEventListener('click', () => {
    const prod = CLOTHING_CATALOG.find((p) => p.id === el('select-product').value);
    if (!prod) return;
    const newItem = { id: prod.id, name: prod.name, price: prod.price, slot: prod.slot, slotLabel: prod.slotLabel, color: state.selectedColor, size: state.selectedSize, thumb: prod.thumb, resultImg: prod.resultImg, kind: 'clothing' };
    const notice = el('conflict-notice');
    let msg = '';
    if (prod.slot === 'full_body') {
      if (state.selectedClothing.length) msg = 'Đã thay thế trang phục trước đó vì sản phẩm mới thuộc nhóm Nguyên bộ.';
      state.selectedClothing = [newItem];
    } else {
      if (state.selectedClothing.some((g) => g.slot === 'full_body')) {
        msg = 'Đã gỡ trang phục Nguyên bộ để chuyển sang chế độ phối rời.';
        state.selectedClothing = [newItem];
      } else if (state.selectedClothing.some((g) => g.slot === prod.slot)) {
        msg = `Đã thay thế sản phẩm nhóm ${prod.slotLabel} bằng ${prod.name}.`;
        state.selectedClothing = state.selectedClothing.filter((g) => g.slot !== prod.slot).concat(newItem);
      } else {
        state.selectedClothing.push(newItem);
      }
    }
    if (msg) { el('conflict-notice-text').textContent = msg; notice.classList.remove('hidden'); notice.classList.add('flex'); }
    else notice.classList.add('hidden');
    renderSelectedItems();
    showToast(`Đã chọn ${prod.name}`);
  });

  // Add Jewelry with Slot Rules
  el('btn-add-jewelry').addEventListener('click', () => {
    const prod = JEWELRY_CATALOG.find((p) => p.id === el('select-j-product').value);
    if (!prod) return;
    const newItem = { id: prod.id, name: prod.name, price: prod.price, slot: prod.slot, slotLabel: prod.slotLabel, color: prod.material, size: 'Freesize', thumb: prod.thumb, resultImg: prod.resultImg, kind: 'jewelry' };
    const hadSame = state.selectedJewelry.some((j) => j.slot === prod.slot);
    if (hadSame) {
      el('conflict-notice-text').textContent = `Đã thay thế ${prod.slotLabel.toLowerCase()} trước đó bằng ${prod.name}.`;
      el('conflict-notice').classList.remove('hidden'); el('conflict-notice').classList.add('flex');
    }
    state.selectedJewelry = state.selectedJewelry.filter((j) => j.slot !== prod.slot).concat(newItem);
    renderSelectedItems();
    showToast(`Đã chọn ${prod.name}`);
  });

  // Run & Reset
  function runTryOn() {
    if (state.method === 'image' && !state.hasPhoto) { showToast('Vui lòng tải ảnh cá nhân hoặc chọn ảnh mẫu trước.'); return; }
    if (getActiveItems().length === 0) { showToast('Vui lòng chọn ít nhất 1 sản phẩm để thử ảo.'); return; }
    state.workspaceState = 'processing';
    renderWorkspace();
    setTimeout(() => {
      state.workspaceState = 'result'; state.resultTab = 'result';
      renderWorkspace();
      if (window.innerWidth < 768) el('preview-workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 900);
  }
  el('btn-start-tryon').addEventListener('click', runTryOn);
  el('btn-retry-tryon').addEventListener('click', runTryOn);
  el('btn-reset-all').addEventListener('click', () => {
    if (state.tryonType === 'clothing') state.selectedClothing = [];
    else if (state.tryonType === 'jewelry') state.selectedJewelry = [];
    else { state.selectedClothing = []; state.selectedJewelry = []; }
    el('conflict-notice').classList.add('hidden');
    renderSelectedItems();
    state.workspaceState = state.method === 'camera' ? 'camera' : (state.hasPhoto ? 'uploaded' : 'empty');
    renderWorkspace();
    showToast('Đã đặt lại thiết lập thử ảo.');
  });

  function addStudioItems(items) {
    items.forEach(item => {
      const product = { id: item.id, name: item.name, priceNum: item.price, price: formatVND(item.price), image: item.thumb, variant: item.color+' / '+item.size, qty: 1, selected: true };
      const shared = HunaProto.getState(); shared.products ||= {}; shared.products[product.id] = product;
      HunaProto.registerProduct(product); HunaProto.addToCart(product);
    });
  }
  // Result Controls
  el('tab-view-result').addEventListener('click', () => { state.resultTab = 'result'; renderResultTabView(); });
  el('tab-view-original').addEventListener('click', () => { state.resultTab = 'original'; renderResultTabView(); });
  el('tab-view-compare').addEventListener('click', () => { state.resultTab = 'compare'; renderResultTabView(); });
  el('compare-range').addEventListener('input', (e) => {
    const val = e.target.value;
    el('compare-before-clip').style.clipPath = `inset(0 ${100 - val}% 0 0)`;
    el('compare-divider').style.left = `${val}%`;
  });
  el('btn-zoom-result').addEventListener('click', () => { el('zoom-modal').classList.remove('hidden'); el('zoom-modal').classList.add('flex'); });
  el('btn-close-zoom').addEventListener('click', () => { el('zoom-modal').classList.add('hidden'); el('zoom-modal').classList.remove('flex'); });
  el('btn-download-result').addEventListener('click', async () => {
    const src=el('zoom-modal-img').src;
    try { const blob=await (await fetch(src)).blob(); if (!blob.type.startsWith('image/')) throw new Error('Original image unavailable'); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='huna-mock-result.png'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); } catch(e) { showToast('Không tải được ảnh mẫu. Vui lòng thử lại.'); }
  });
  el('btn-add-all-cart').addEventListener('click', () => addStudioItems(getActiveItems()));

  // Deep Linking Support (?type=clothing|jewelry|combo&method=image|camera)
  const previousSelection = HunaProto.getState().tryonSelection;
  if (previousSelection) { state.selectedClothing = previousSelection.selectedClothing || []; state.selectedJewelry = previousSelection.selectedJewelry || []; }
  window.HunaStudio = { getActiveItems, state, renderSelectedItems, renderWorkspace };
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('product');
  const product = HunaProto.catalog.find(p => p.id === requested);
  if (product) {
    const item = { id: product.id, name: product.name, price: product.priceNum, slot: product.group === 'jewelry' ? 'earrings' : 'top', slotLabel: product.group === 'jewelry' ? 'Trang sức' : 'Trang phục', color: product.variant, size: '', thumb: product.image, resultImg: product.image, kind: product.group === 'jewelry' ? 'jewelry' : 'clothing' };
    if (item.kind === 'jewelry') state.selectedJewelry = [item]; else state.selectedClothing = [item];
  }
  const qType = params.get('type') || (params.get('tab') === 'apparel' ? 'clothing' : params.get('tab'));
  const qMethod = params.get('method');
  populateClothingTypes();
  populateJewelryTypes();
  if (qMethod === 'camera' || qMethod === 'image') switchMethod(qMethod);
  if (qType === 'jewelry' || qType === 'combo' || qType === 'clothing') switchTryonType(qType, true);
  else switchTryonType('clothing', true);
})();
