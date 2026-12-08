PORT ?= 8080

.PHONY: run blog privacy hooks

# Builds the post list and RSS feeds from blog/*/index.<lang>.md.
blog:
	node scripts/build-blog.mjs

# Renders the privacy policy markdown (en + vi) into the static page privacy/index.html.
privacy:
	node scripts/build-privacy.mjs

# Serves the site at http://localhost:$(PORT)/ (root-absolute paths need the site at the domain root).
run: blog privacy
	node scripts/serve.mjs $(PORT)

# Enables the pre-commit hook that runs `make blog` (run once per clone).
hooks:
	git config core.hooksPath .githooks
