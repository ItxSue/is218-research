// Preview colors only when explicitly selected through a preview URL.
const chosenPalette=new URLSearchParams(location.search).get('palette');
if(['coast','clay','orchid','pine'].includes(chosenPalette))document.body.dataset.palette=chosenPalette;
