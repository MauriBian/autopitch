import { createStore } from 'vuex';
import auth from './modules/auth';
import account from './modules/account';
import contacts from './modules/contacts';
import dashboard from './modules/dashboard';
import allEmails from './modules/allEmails';
import assistant from './modules/assistant';
import templates from './modules/templates';

const store = createStore({
  modules: {
    auth,
    contacts,
    assistant,
    allEmails,
    dashboard,
    account,
    templates,
  }
});

export default store;