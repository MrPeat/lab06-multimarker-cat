const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const mouseTarget = document.querySelector('#mouse-target');
const catMotion = document.querySelector('#cat-motion');
const catGltf = document.querySelector('#cat-gltf');
const mouseMotion = document.querySelector('#mouse-motion');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const mouseStatus = document.querySelector('#mouse-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
// เก็บสถานะการ์ดแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = { catSeen: false, itemSeen: false, mouseSeen: false };
let powered = false;
let dancing = false;
let danceRafId = null;

function shouldPowerCat() {
  // TODO: แก้บรรทัด return false ด้านล่าง ให้ตรวจ state.catSeen และ state.itemSeen ด้วย &&
  // ให้คืน true เฉพาะเมื่อทั้งสองค่าเป็น true พร้อมกัน ถ้าหายไปหนึ่งใบต้องคืน false
  return state.catSeen && state.itemSeen;
}

function syncPowerAnimation() {
  if (powered && !dancing) {
    catMotion.setAttribute('animation__power', {
      property: 'position', from: '0 0 0', to: '0 0.12 0',
      dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
    });
  } else {
    catMotion.removeAttribute('animation__power');
    if (!dancing) {
      catMotion.object3D.position.set(0, 0, 0);
      catMotion.setAttribute('position', '0 0 0');
    }
  }
}

function danceTick(now) {
  if (!dancing) return;
  const beat = now * 0.001 * 6;

  const catBounce = Math.abs(Math.sin(beat)) * (powered ? 0.18 : 0.13);
  catMotion.object3D.position.set(
    Math.sin(beat * 0.5) * 0.14,
    catBounce,
    0
  );
  catMotion.object3D.rotation.set(
    Math.sin(beat) * 0.10,
    Math.sin(beat * 0.5) * 0.65,
    -Math.sin(beat * 0.5) * 0.22
  );

  if (mouseMotion) {
    const mouseBounce = Math.abs(Math.sin(beat + 0.4)) * 0.14;
    mouseMotion.object3D.position.set(
      -Math.sin(beat * 0.5) * 0.14,
      mouseBounce,
      0
    );
    mouseMotion.object3D.rotation.set(
      Math.cos(beat) * 0.10,
      -Math.sin(beat * 0.5) * 0.75,
      Math.sin(beat * 0.5) * 0.24
    );
  }

  danceRafId = requestAnimationFrame(danceTick);
}

function setDancing(nextDancing) {
  if (nextDancing === dancing) return;
  dancing = nextDancing;

  message.classList.toggle('dancing', dancing);

  if (dancing) {
    if (catGltf) {
      catGltf.setAttribute('animation-mixer', 'clip: jump; loop: repeat; timeScale: 1.4');
    }
    syncPowerAnimation();
    danceRafId = requestAnimationFrame(danceTick);
  } else {
    if (danceRafId !== null) {
      cancelAnimationFrame(danceRafId);
      danceRafId = null;
    }
    if (catGltf) {
      catGltf.setAttribute('animation-mixer', 'clip: idle; loop: repeat; timeScale: 1');
    }
    catMotion.object3D.rotation.set(0, 0, 0);
    catMotion.setAttribute('rotation', '0 0 0');
    if (mouseMotion) {
      mouseMotion.object3D.position.set(0, 0, 0);
      mouseMotion.object3D.rotation.set(0, 0, 0);
      mouseMotion.setAttribute('position', '0 0 0');
      mouseMotion.setAttribute('rotation', '0 0 0');
    }
    syncPowerAnimation();
  }
}

function render() {
  // หน้าเดโม (?demo) ใช้เงื่อนไขที่เตรียมไว้ URL ปกติเรียก shouldPowerCat() ที่นิสิตเติม
  const nextPowered = demoMode ? state.catSeen && state.itemSeen : shouldPowerCat();
  const nextDancing = state.catSeen && state.mouseSeen;
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  if (mouseStatus) {
    mouseStatus.textContent = state.mouseSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  }

  if (nextPowered !== powered) {
    powered = nextPowered;
    powerRing.setAttribute('visible', powered);
    message.classList.toggle('powered', powered);
    syncPowerAnimation();
  }

  setDancing(nextDancing);

  if (dancing && powered) {
    message.textContent = 'แมวได้พลังแล้ว กำลังเต้นกับหนู!';
  } else if (dancing) {
    message.textContent = 'แมวเจอหนูแล้ว! กำลังเต้นด้วยกัน!';
  } else if (powered) {
    message.textContent = 'แมวได้พลังแล้ว!';
  } else if (state.catSeen && state.itemSeen) {
    message.textContent = 'พบทั้งสองใบแล้ว · เติม TODO ให้แมวตอบสนอง';
  } else if (state.itemSeen && state.mouseSeen) {
    message.textContent = 'พบไอเท็มและหนู · ขยับการ์ดแมวเข้ากล้อง';
  } else if (state.mouseSeen) {
    message.textContent = 'พบหนู · ขยับการ์ดแมวเข้ากล้องเพื่อเต้นด้วยกัน';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็มหรือหนู · ขยับการ์ดเข้ากล้อง';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็ม · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว ไอเท็ม หรือหนู';
  }
}

// key ระบุว่าจะอัปเดต catSeen หรือ itemSeen ตามการ์ดที่ส่งเข้ามา
function watchTarget(target, key) {
  // พบการ์ดใบนี้ ให้ตั้งสถานะเป็น true แล้วตรวจเงื่อนไขทั้งคู่อีกครั้ง
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  // ติดตามการ์ดใบนี้ไม่ได้แล้ว ให้ตั้งสถานะเป็น false แล้วอัปเดตหน้าจอและพลังของแมว
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
if (mouseTarget) {
  watchTarget(mouseTarget, 'mouseSeen');
}
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
