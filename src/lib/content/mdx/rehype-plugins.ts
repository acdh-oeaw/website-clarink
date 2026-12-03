/* oxlint-disable typescript/explicit-module-boundary-types */

import {
	withCustomHeadingIds,
	withIframeTitles,
	withImageImports,
	withImageSizes,
	withTableOfContents,
	withUnwrappedMdxFlowContent,
} from "@acdh-oeaw/mdx-lib";
import withHeadingIds from "rehype-slug";
import type { Pluggable } from "unified";

export function createCustomHeadingIdsPlugin() {
	return withCustomHeadingIds satisfies Pluggable;
}

export function createHeadingIdsPlugin() {
	return withHeadingIds satisfies Pluggable;
}

export function createIframeTitlesPlugin(components?: Array<string>) {
	return [withIframeTitles, { components }] satisfies Pluggable;
}

export function createImageImportsPlugin(components?: Array<string>, publicPath?: string) {
	return [withImageImports, { components, publicPath }] satisfies Pluggable;
}

export function createImageSizesPlugin(components?: Array<string>, publicPath?: string) {
	return [withImageSizes, { components, publicPath }] satisfies Pluggable;
}

export function createTableOfContentsPlugin() {
	return withTableOfContents satisfies Pluggable;
}

export function createUnwrappedMdxFlowContentPlugin(components?: Array<string>) {
	return [withUnwrappedMdxFlowContent, { components }] satisfies Pluggable;
}
