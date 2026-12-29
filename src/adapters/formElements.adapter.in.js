const defaultDebouce = 250;

export function formAdapter(formEl, debounce=defaultDebouce) {
  return store => [...formEl.elements].forEach(fieldEl => {
    fieldEl.type === 'file'
      ? formFileAdapter(fieldEl)(store)
      : formInputAdapter(fieldEl, debounce)(store);
  });
};

export function formInputAdapter(fieldEl, debounce=defaultDebouce) {
  let sto = 0;

  return store => log(store).has(fieldEl.name) && fieldEl.addEventListener('input', e => {
    clearTimeout(sto);
    sto = setTimeout(() => store.set(fieldEl.name, fieldEl.value), debounce);
  });
};

export function formFileAdapter(fieldEl) {
  return store => store.has(fieldEl.name) && fieldEl.addEventListener('input', async e => {
    const fileContent = await getFileContent(e.target.files[0]);
    store.set(fieldEl.name, fileContent);
  });
};


function getFileContent(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.readAsDataURL(file);
  });
}