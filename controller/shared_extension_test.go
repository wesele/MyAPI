package controller

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func makeExtensionZipBytes(t *testing.T, includeManifest bool) []byte {
	t.Helper()
	var buf bytes.Buffer
	zw := zip.NewWriter(&buf)
	name := "readme.txt"
	body := "hello"
	if includeManifest {
		name = "manifest.json"
		body = `{"manifest_version":3,"version":"1.2.3"}`
	}
	w, err := zw.Create(name)
	require.NoError(t, err)
	_, err = w.Write([]byte(body))
	require.NoError(t, err)
	require.NoError(t, zw.Close())
	return buf.Bytes()
}

func TestResolveLatestSharedExtensionSelectsHighestSemver(t *testing.T) {
	dir := t.TempDir()
	for _, name := range []string{
		"modern-translator-v1.0.1.zip",
		"modern-translator-v1.2.0.zip",
		"modern-translator-v1.10.0.zip",
		"modern-translator-v1.9.9.zip",
		"modern-translator-firefox-v9.9.9.zip",
		"notes.txt",
	} {
		require.NoError(t, os.WriteFile(filepath.Join(dir, name), []byte("zip"), 0o644))
	}

	got := ResolveLatestSharedExtension(dir)
	assert.Equal(t, "1.10.0", got.Version)
	assert.Equal(t, "modern-translator-v1.10.0.zip", got.Filename)
	assert.Equal(t, "/downloads/modern-translator-v1.10.0.zip", got.DownloadURL)
	assert.Equal(t, int64(3), got.Size)
	require.NotNil(t, got.Firefox)
	assert.Equal(t, "9.9.9", got.Firefox.Version)
	assert.Equal(t, "modern-translator-firefox-v9.9.9.zip", got.Firefox.Filename)
	assert.Equal(t, "/downloads/modern-translator-firefox-v9.9.9.zip", got.Firefox.DownloadURL)
}

func TestResolveLatestSharedExtensionFallbackWhenEmpty(t *testing.T) {
	dir := t.TempDir()
	got := ResolveLatestSharedExtension(dir)
	assert.Equal(t, defaultExtensionVersion, got.Version)
	assert.Equal(t, defaultExtensionFilename, got.Filename)
	assert.Equal(t, "/downloads/"+defaultExtensionFilename, got.DownloadURL)
	require.NotNil(t, got.Firefox)
	assert.Equal(t, defaultExtensionVersion, got.Firefox.Version)
	assert.Equal(t, defaultFirefoxExtensionFilename, got.Firefox.Filename)
	assert.Equal(t, "/downloads/"+defaultFirefoxExtensionFilename, got.Firefox.DownloadURL)
}

func TestServeSharedDownloadPrefersDiskAndFallsBackToEmbedded(t *testing.T) {
	gin.SetMode(gin.TestMode)
	diskDir := t.TempDir()
	embedRoot := t.TempDir()
	require.NoError(t, os.MkdirAll(filepath.Join(embedRoot, "downloads"), 0o755))

	require.NoError(t, os.WriteFile(filepath.Join(diskDir, "modern-translator-v1.0.2.zip"), []byte("disk-v102"), 0o644))
	require.NoError(t, os.WriteFile(filepath.Join(diskDir, "modern-translator-firefox-v1.0.2.zip"), []byte("disk-ff-v102"), 0o644))
	require.NoError(t, os.WriteFile(filepath.Join(embedRoot, "downloads", "modern-translator-v1.0.1.zip"), []byte("embed-v101"), 0o644))
	t.Setenv("DOWNLOADS_DIR", diskDir)

	engine := gin.New()
	handler := ServeSharedDownload(static.LocalFile(embedRoot, false))
	engine.GET("/downloads/:filename", handler)
	engine.HEAD("/downloads/:filename", handler)

	// Disk file wins
	w := httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/downloads/modern-translator-v1.0.2.zip", nil))
	assert.Equal(t, http.StatusOK, w.Code)
	assert.Equal(t, "disk-v102", w.Body.String())
	assert.Contains(t, w.Header().Get("Content-Disposition"), "modern-translator-v1.0.2.zip")

	// Embedded fallback works
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/downloads/modern-translator-v1.0.1.zip", nil))
	assert.Equal(t, http.StatusOK, w.Code)
	assert.Equal(t, "embed-v101", w.Body.String())

	// Latest alias redirects to highest version on disk
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/downloads/modern-translator-latest.zip", nil))
	assert.Equal(t, http.StatusFound, w.Code)
	assert.Equal(t, "/downloads/modern-translator-v1.0.2.zip", w.Header().Get("Location"))

	// Firefox latest alias redirects to highest Firefox version on disk
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/downloads/modern-translator-firefox-latest.zip", nil))
	assert.Equal(t, http.StatusFound, w.Code)
	assert.Equal(t, "/downloads/modern-translator-firefox-v1.0.2.zip", w.Header().Get("Location"))

	// Path traversal rejected
	w = httptest.NewRecorder()
	engine.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/downloads/..secret", nil))
	assert.Equal(t, http.StatusNotFound, w.Code)
}

func TestUploadSharedExtensionValidatesAndPersists(t *testing.T) {
	gin.SetMode(gin.TestMode)
	diskDir := t.TempDir()
	t.Setenv("DOWNLOADS_DIR", diskDir)

	engine := gin.New()
	engine.POST("/api/shared/extension/upload", UploadSharedExtension)
	engine.GET("/api/shared/extension/latest", GetLatestSharedExtension)

	upload := func(filename string, content []byte) *httptest.ResponseRecorder {
		var body bytes.Buffer
		mw := multipart.NewWriter(&body)
		part, err := mw.CreateFormFile("file", filename)
		require.NoError(t, err)
		_, err = part.Write(content)
		require.NoError(t, err)
		require.NoError(t, mw.Close())

		req := httptest.NewRequest(http.MethodPost, "/api/shared/extension/upload", &body)
		req.Header.Set("Content-Type", mw.FormDataContentType())
		w := httptest.NewRecorder()
		engine.ServeHTTP(w, req)
		return w
	}

	// Invalid filename rejected
	w := upload("evil.zip", makeExtensionZipBytes(t, true))
	assert.Equal(t, http.StatusBadRequest, w.Code)

	// Missing manifest.json rejected
	w = upload("modern-translator-v1.2.3.zip", makeExtensionZipBytes(t, false))
	assert.Equal(t, http.StatusBadRequest, w.Code)

	// Valid upload succeeds and becomes latest
	w = upload("modern-translator-v1.2.3.zip", makeExtensionZipBytes(t, true))
	require.Equal(t, http.StatusOK, w.Code)

	latestRec := httptest.NewRecorder()
	engine.ServeHTTP(latestRec, httptest.NewRequest(http.MethodGet, "/api/shared/extension/latest", nil))
	require.Equal(t, http.StatusOK, latestRec.Code)

	var resp struct {
		Success bool                `json:"success"`
		Data    SharedExtensionInfo `json:"data"`
	}
	require.NoError(t, json.Unmarshal(latestRec.Body.Bytes(), &resp))
	assert.True(t, resp.Success)
	assert.Equal(t, "1.2.3", resp.Data.Version)
	assert.Equal(t, "modern-translator-v1.2.3.zip", resp.Data.Filename)
	assert.Equal(t, "/downloads/modern-translator-v1.2.3.zip", resp.Data.DownloadURL)
}
