import { REDIRECT_RULES } from "../worker/redirects.ts";

// Generate ordered Caddy matchers from the rules also used by the site Worker.
for (const [index, { from, to, status }] of REDIRECT_RULES.entries()) {
	const id = "legacy" + index;
	const captures = {};
	let group = 0;
	const matcher = from.split("/").map((part) => {
		if (part === "*" || part.startsWith(":")) {
			const name = part === "*" ? "splat" : part.slice(1);
			captures[name] = "{re." + id + "." + ++group + "}";
			return part === "*" ? "(.+?)" : "([^/]+)";
		}
		return part.replace(/[.*+?^{}()|[\]\\]/g, "\\$&");
	}).join("/");
	const target = to.replace(/:([A-Za-z]\w*)/g, (_, name) => captures[name]);
	process.stdout.write(
		"@" + id + " path_regexp " + id + " ^" + matcher + "/*$\n" +
		"redir @" + id + " " + target + "{http.request.uri.prefixed_query} " + status + "\n",
	);
}
