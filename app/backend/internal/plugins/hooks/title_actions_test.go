package hooks

import (
	"net/http"
	"strings"
	"testing"
)

// A page may say it is an action on movies or shows; the app lists it in
// those titles' menus, for the same people who may open the page.
func TestPageOnTitles(t *testing.T) {
	g := newRig(t, map[string][]string{"art": {"pages.add"}})
	for _, bad := range []string{`["album"]`, `["movie","movie"]`, `"movie"`} {
		body := `[{"id":"pick","title":"Choose poster","file":"pick.html","on_titles":` + bad + `}]`
		if w := g.do(plug("art"), "PUT", "/api/v1/plugin-hooks/pages", body); w.Code != http.StatusBadRequest {
			t.Errorf("on_titles %s: %d %s", bad, w.Code, w.Body)
		}
	}
	if w := g.do(plug("art"), "PUT", "/api/v1/plugin-hooks/pages", `[{"id":"pick","title":"Choose poster","file":"pick.html","on_titles":["movie","show"]}]`); w.Code != http.StatusNoContent {
		t.Fatal(w.Code, w.Body)
	}
	g.h.Name = func(id string) string { return map[string]string{"art": "Postarr"}[id] }
	if w := g.do(owner, "GET", "/api/v1/plugin-pages", ""); !strings.Contains(w.Body.String(), `"on_titles":["movie","show"]`) || !strings.Contains(w.Body.String(), `"plugin_name":"Postarr"`) {
		t.Fatalf("list: %d %s", w.Code, w.Body)
	}
}

// A page may also ask for the menu of a download that needs a decision.
func TestCheckPagesOnDownloads(t *testing.T) {
	ps, err := CheckPages([]byte(`[{"id":"p","title":"P","file":"p.html","on_downloads":true}]`))
	if err != nil || !ps[0].OnDownloads {
		t.Fatalf("%v %+v", err, ps)
	}
	if _, err := CheckPages([]byte(`[{"id":"p","title":"P","file":"p.html","on_downloads":"yes"}]`)); err == nil {
		t.Error("took a word for on_downloads")
	}
}

// The menu wording is plain text, like the title.
func TestCheckPagesMenuTitle(t *testing.T) {
	for in, ok := range map[string]bool{`"Check this title"`: true, `""`: true, `"<b>"`: false, `3`: false} {
		_, err := CheckPages([]byte(`[{"id":"p","title":"P","file":"p.html","on_titles":["movie"],"menu_title":` + in + `}]`))
		if (err == nil) != ok {
			t.Errorf("%s: %v", in, err)
		}
	}
}
