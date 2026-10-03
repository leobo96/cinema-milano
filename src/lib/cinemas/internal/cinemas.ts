import { arlecchino } from "#/lib/cinemas/internal/adapters/arlecchino";
import { asteria } from "#/lib/cinemas/internal/adapters/asteria";
import { centrale } from "#/lib/cinemas/internal/adapters/centrale";
import { cinemino } from "#/lib/cinemas/internal/adapters/cinemino";
import { ducale } from "#/lib/cinemas/internal/adapters/ducale";
import { eliseo } from "#/lib/cinemas/internal/adapters/eliseo";
import { mexico } from "#/lib/cinemas/internal/adapters/mexico";
import { orfeo } from "#/lib/cinemas/internal/adapters/orfeo";
import { stella } from "#/lib/cinemas/internal/adapters/stella";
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
