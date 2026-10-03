import type { CinemaSource } from "#/lib/cinemas/internal/core/repos/cinema-source.port";
import { arlecchino } from "./arlecchino.source";
import { asteria } from "./asteria.source";
import { centrale } from "./centrale.source";
import { cinemino } from "./cinemino.source";
import { ducale } from "./ducale.source";
import { eliseo } from "./eliseo.source";
import { mexico } from "./mexico.source";
import { orfeo } from "./orfeo.source";
import { stella } from "./stella.source";

export const cinemaSources: CinemaSource[] = [
	stella,
	asteria,
	cinemino,
	orfeo,
	mexico,
	ducale,
	eliseo,
	arlecchino,
	centrale,
];
