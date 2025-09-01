// --- IndexedDB helpers ---
const DB_NAME = 'drumkit-db';
const STORE_NAME = 'audios';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = function(event) {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'name' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function saveAudioToDB(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      openDB().then(db => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put({ name: file.name, data: e.target.result });
        tx.oncomplete = resolve;
        tx.onerror = reject;
      }).catch(reject);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function getAllAudiosFromDB() {
  return openDB().then(db => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

// --- Crear pads y audios desde IndexedDB al cargar la página ---
window.addEventListener('DOMContentLoaded', async () => {
  const launchpad = document.getElementById('launchpad');
  const audios = await getAllAudiosFromDB();
  audios.forEach(audioObj => {
    // Crear pad
    const div = document.createElement("div");
    div.setAttribute("class", "pad");
    div.setAttribute("data-key", audioObj.name);
    div.setAttribute("id", audioObj.name);
    div.appendChild(document.createTextNode(audioObj.name));
    launchpad.appendChild(div);

    // Crear audio
    const audio = document.createElement("audio");
    audio.setAttribute("data-key", audioObj.name);
    audio.setAttribute("id", audioObj.name);
    // Crear un blob para el src
    const blob = new Blob([audioObj.data]);
    audio.src = URL.createObjectURL(blob);
    document.body.appendChild(audio);
  });
});

// --- Guardar archivos seleccionados en IndexedDB ---
if (window.FileList && window.File && window.FileReader) {
  document.getElementById('file-selector').addEventListener('change', async event => {
    const files = event.target.files;
    for (let i = 0; i < files.length; i++) {
      await saveAudioToDB(files[i]);
    }
    // Recargar la página para mostrar los nuevos pads
    location.reload();
  });
}

// --- Función clearDB para limpiar la BD ---
function clearDB() {
  openDB().then(db => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    tx.oncomplete = () => {
      // Opcional: recargar la página para reflejar los cambios
      location.reload();
    };
  });
}

document.getElementById('clear-db').addEventListener('click', clearDB);

// --- Función playSound sin cambios, funciona igual ---
window.addEventListener('keydown', playSound);
window.addEventListener('click', playSound);
const launchpad = document.getElementById('launchpad');

function playSound(e) {
  if(sessionStorage.getItem('playedId')){
    const lastPlayedId = sessionStorage.getItem('playedId');
    const lastPad = document.querySelector(`.pad[data-key="${lastPlayedId}"]`);
    const lastSound = document.querySelector(`audio[id="${lastPlayedId}"]`);
    if(lastPad){
      lastPad.classList.remove('playing');
    }
    if(lastSound){
      lastSound.pause();
    }
  }
  
  const id = e.srcElement.id ;
  const mySound = document.querySelector(`audio[id="${id}"]`);
  const pad = document.querySelector(`.pad[data-key="${id}"]`);
  sessionStorage.setItem('playedId', id);
  
  if (!mySound) return;
  
  mySound.currentTime = 0;
  mySound.play();
  pad.classList.add('playing');
}

// window.addEventListener('keydown', playSound);
// window.addEventListener('click', playSound);
// const launchpad = document.getElementById('launchpad');


// function playSound(e) {

//   if(sessionStorage.getItem('playedId')){
//     const lastPlayedId = sessionStorage.getItem('playedId');
//     const lastPad = document.querySelector(`.pad[data-key="${lastPlayedId}"]`);
//     const lastSound = document.querySelector(`audio[id="${lastPlayedId}"]`);
//     if(lastPad){
//       lastPad.classList.remove('playing');
//     }
//     if(lastSound){
//       lastSound.pause();
//     }
//   }
  
//   const id = e.srcElement.id ;
//   const mySound = document.querySelector(`audio[id="${id}"]`);
//   const pad = document.querySelector(`.pad[data-key="${id}"]`);
//   // Guardar ID
//   sessionStorage.setItem('playedId', id);
//   // Leer
//   // const valor = sessionStorage.getItem('playedId');
  
//   if (!mySound) return;
  
//   mySound.currentTime = 0;
//   mySound.play();
//   pad.classList.add('playing');
// }
      
// if (window.FileList && window.File && window.FileReader) {
//   document.getElementById('file-selector').addEventListener('change', event => {
//     const files = event.target.files;
//     for(var i = 0; i < files.length; i++){
//       var file = event.target.files[i];
//       var div = document.createElement("div");
//       var contenido = document.createTextNode(file.name);
//       div.setAttribute("class", "pad");
//       div.setAttribute("data-key", file.name);
//       div.setAttribute("id", file.name);
//       div.appendChild(contenido);
//       launchpad.appendChild(div);
//       var audio = document.createElement("audio");
//       audio.setAttribute("data-key", file.name);
//       audio.setAttribute("id", file.name);
//       document.body.appendChild(audio);
//       // Usa una función para aislar el contexto
//       (function(audioElement, fileObj) {
//         const reader = new FileReader();
//         reader.addEventListener('load', event => {
//           audioElement.setAttribute("src", event.target.result);
//         });
//         reader.readAsDataURL(fileObj);
//       })(audio, file);
//     }      
//   }); 
// }