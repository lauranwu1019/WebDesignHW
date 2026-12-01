'use strict';

const memberKey = 'quality-farm-demo-registration';

function getDemoMember() {
  try {
    return sessionStorage.getItem(memberKey) === 'complete';
  } catch {
    return false;
  }
}

function setDemoMember(registered) {
  try {
    if (registered) sessionStorage.setItem(memberKey, 'complete');
    else sessionStorage.removeItem(memberKey);
    return true;
  } catch {
    return false;
  }
}
