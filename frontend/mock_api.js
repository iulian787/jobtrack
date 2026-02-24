import { getJobs } from "./storage.js";

export function fetchJobsMock() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getJobs());
    }, 700);
  });
}
