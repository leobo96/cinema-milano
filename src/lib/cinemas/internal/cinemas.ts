import { arlecchino } from "#/lib/cinemas/internal/implementations/sources/arlecchino.source";
import { asteria } from "#/lib/cinemas/internal/implementations/sources/asteria.source";
import { centrale } from "#/lib/cinemas/internal/implementations/sources/centrale.source";
import { cinemino } from "#/lib/cinemas/internal/implementations/sources/cinemino.source";
import { ducale } from "#/lib/cinemas/internal/implementations/sources/ducale.source";
import { eliseo } from "#/lib/cinemas/internal/implementations/sources/eliseo.source";
import { mexico } from "#/lib/cinemas/internal/implementations/sources/mexico.source";
import { orfeo } from "#/lib/cinemas/internal/implementations/sources/orfeo.source";
import { stella } from "#/lib/cinemas/internal/implementations/sources/stella.source";
import type { Cinema } from "./cinema.types";

export const cinemas: Cinema[] = [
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
