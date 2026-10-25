import { m } from "#/paraglide/messages";

/** "Porta Romana · Nessuna prenotazione online": the neighbourhood, then how booking works when it doesn't. */
export const placeLine = (neighbourhood: string, noBooking: boolean): string =>
	[neighbourhood, noBooking ? m.film_detail_no_booking() : ""]
		.filter((part) => part !== "")
		.join(" · ");
