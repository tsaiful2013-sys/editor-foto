/* daftar service worker agar aplikasi bisa dipasang dan jalan offline (hanya di alamat http/https) */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
