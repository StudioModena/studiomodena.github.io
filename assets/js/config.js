/* Punto unico di configurazione del sito Studio Modena.
   Per aggiornare orari, email, comuni o il numero WhatsApp, modifica questo file
   e rigenera le pagine con sito_sorgenti/genera.py.
   whatsappNumero: cifre con prefisso internazionale, senza + né spazi (es. 390175230937).
   Il link wa.me si costruisce da questo valore. */
window.STUDIO_CONFIG = {
  "emailInfo": "info@studiomodenasrl.it",
  "emailPerizie": "perizie@studiomodenasrl.it",
  "whatsappNumero": "390175230937",
  "whatsappVisibile": "0175 230937",
  "telefono": "+390175230937",
  "telefonoVisibile": "0175 230937",
  "orari": {
    "verificatiIl": "3 dicembre 2026",
    "fonte": "scheda Google dello studio",
    "feriali": "Lunedì–venerdì: 8:00–12:00 e 14:30–18:30",
    "weekend": "Sabato e domenica: chiuso",
    "chiusureSpeciali": ["8 dicembre", "25 dicembre", "26 dicembre", "1 gennaio", "6 gennaio"]
  },
  "comuni": ["Costigliole Saluzzo", "Saluzzo", "Cuneo", "Fossano", "Savigliano", "Centallo", "Sampeyre"]
};
