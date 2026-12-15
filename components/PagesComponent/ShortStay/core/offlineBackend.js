// Intentionally disconnected Short Stay adapter. Replace with authorized CA HUBB API integration later.
const unavailable = () => new Error("CA HUBB Short Stay backend is not connected.");
export async function readPublicCatalog() { return { items: [], nextCursor: null }; }
export function getFunctions() { return null; }
export function httpsCallable() { return async () => { throw unavailable(); }; }
export function doc() { return null; }
export async function getDoc() { throw unavailable(); }
export async function checkStayReviewer() { return false; }
export function newSmartStaySubmissionId() { return globalThis.crypto?.randomUUID?.() || String(Date.now()); }
export function watchApprovedStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export function watchMyStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export function watchReviewedStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export function watchPendingStays(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export async function uploadStayPhotos() { throw unavailable(); }
export async function submitStayListing() { throw unavailable(); }
export function watchStayRequests(...args) { const error = args[args.length - 1]; queueMicrotask(() => { if (typeof error === "function")
    error(unavailable().message); }); return () => { }; }
export async function sendStayRequest() { throw unavailable(); }
export async function reserveStayRequest() { throw unavailable(); }
export async function decideStayRequest() { throw unavailable(); }
export async function cancelStayRequest() { throw unavailable(); }
export async function manageHostListing() { throw unavailable(); }
export async function reviewStayListing() { throw unavailable(); }
export async function getBookingSettings() { throw unavailable(); }
export async function quoteStay() { throw unavailable(); }
export async function reserveStay() { throw unavailable(); }
export async function getReservation() { throw unavailable(); }
export async function cancelReservation() { throw unavailable(); }
export async function unavailableStays() { throw unavailable(); }
export async function getMyReservation() { throw unavailable(); }
export async function searchStayAvailability() { throw unavailable(); }
export async function getMyReservations() { throw unavailable(); }
export async function listMyStayBookings() { throw unavailable(); }
export async function listStayBookingEvents() { throw unavailable(); }
export async function markStayBookingEventRead() { throw unavailable(); }
export async function syncStayBookingEvents() { throw unavailable(); }
export async function submitStayReview() { throw unavailable(); }
export async function listStayReviews() { throw unavailable(); }
export async function quoteStayExtension() { throw unavailable(); }
export async function respondStayReview() { throw unavailable(); }
export async function getStayReviewSummary() { throw unavailable(); }
export const stayProofLimit = 4 * 1024 * 1024;
export async function loadShortStayBilling() { throw unavailable(); }
export async function submitStayPackagePayment() { throw unavailable(); }
export async function reviewStayPackagePayment() { throw unavailable(); }
export async function uploadSmartStayTourPhotos() { throw unavailable(); }
export async function submitSmartStayPending() { throw unavailable(); }
export async function openStayRequestChat() { throw unavailable(); }
