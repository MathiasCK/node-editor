import "styled-components";

/**
 * styled-components resolves `props.theme` against `DefaultTheme`, which is an
 * empty interface until it's augmented — so every `theme.*` access was a type
 * error. The theme objects live in `~/components/ui/styled`; this mirrors their
 * shape. Both this file and styled-components itself go away with the Tailwind
 * v4 migration.
 */
declare module "styled-components" {
	export interface DefaultTheme {
		bg: string;
		primary: string;
		nodeBg: string;
		nodeColor: string;
		nodeBorder: string;
		minimapMaskBg: string;
		controlsBg: string;
		controlsBgHover: string;
		controlsColor: string;
		controlsBorder: string;
	}
}
