/* WorkStay site settings. chatUrl is the Apps Script /exec link (see Leon/apps-script/SETUP.md).
   While it is empty the chat still works, taking the visitor's details step by step without Gemini. */
window.WS_CONFIG = {
  chatUrl: '',
  email: 'bookings@workstaysolutions.ie',      // CONFIRM (from the advert)
  phone: '+353 (0)41 987 6543',          // CONFIRM (from the advert)
  teaserAfter: 9000                   // ms before the "Need rooms for a crew?" bubble appears (0 = never)
};
