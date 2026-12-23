# VoteCinema • openVaim

Tarayıcıda çalışan tek oyunculu antrenman. Ayarlar bu cihazın tarayıcısında saklanır. Neon bağlantısı gerekmez.

## Yerel test
Node.js ile bu klasörde `node preview.mjs 8152` çalıştır ve http://localhost:8152/aim/ adresini aç. Play düğmesine bas, bir antrenman seç ve Start training düğmesine tıkla.

## Vercel
GitHub üzerinden kediberil/fpsgame deposunu yeni proje olarak içe aktar. Ana dal main, kök dizin ./, framework Other, çıktı public. Derleme adımını boş bırak. Önce Vercel önizlemesinde bir haritayı çalıştır. Projenin Domains bölümüne sadece aim.votecinema.com ekle. DNS sağlayıcında Vercel'in gösterdiği aim kaydını doğrula. Ana siteye ve www kaydına dokunma.

VoteCinema menüsünde HTTPS doğrulandıktan sonra kullanılacak bağlantı

```html
<a href="https://aim.votecinema.com/" target="_blank" rel="noopener">Aim antrenmanı</a>
```

Oyun mutlak yollar kullandığı için ayrı alan adının kökünde çalışır. Haritalar büyük olduğu için veri kullanımını takip et.

Kod ve senaryolar için public/LICENSE.txt geçerlidir. Üçüncü taraf oyun varlıkları bu lisansın kapsamı dışındadır.
