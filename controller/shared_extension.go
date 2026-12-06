package controller

import (
	"archive/zip"
	"bytes"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"

	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
)

const (
	defaultExtensionVersion         = "1.1.1"
	defaultExtensionFilename        = "modern-translator-v1.1.1.zip"
	defaultFirefoxExtensionFilename = "modern-translator-firefox-v1.1.1.zip"
	latestExtensionAlias            = "modern-translator-latest.zip"
	latestFirefoxExtensionAlias     = "modern-translator-firefox-latest.zip"
	maxExtensionUploadBytes         = 25 << 20 // 25 MiB
)

var (
	chromeExtensionZipPattern  = regexp.MustCompile(`^modern-translator-v(\d+)\.(\d+)\.(\d+)\.zip$`)
	firefoxExtensionZipPattern = regexp.MustCompile(`^modern-translator-firefox-v(\d+)\.(\d+)\.(\d+)\.zip$`)
	uploadExtensionZipPattern  = regexp.MustCompile(`^modern-translator-(?:firefox-)?v(\d+)\.(\d+)\.(\d+)\.zip$`)
	safeDownloadNamePattern    = regexp.MustCompile(`^[a-zA-Z0-9._-]+$`)
)

type SharedExtensionArtifact struct {
	Version     string `json:"version"`
	Filename    string `json:"filename"`
	DownloadURL string `json:"download_url"`
	Size        int64  `json:"size,omitempty"`
	UpdatedAt   int64  `json:"updated_at,omitempty"`
}

type SharedExtensionInfo struct {
	Version     string                   `json:"version"`
	Filename    string                   `json:"filename"`
	DownloadURL string                   `json:"download_url"`
	Size        int64                    `json:"size,omitempty"`
	UpdatedAt   int64                    `json:"updated_at,omitempty"`
	Firefox     *SharedExtensionArtifact `json:"firefox,omitempty"`
}

// SharedDownloadsDir returns the runtime directory for uploaded downloadable
// assets. Inside the production container (WORKDIR /data), the default
// "./downloads" resolves to /data/downloads, which is bind-mounted on the host.
func SharedDownloadsDir() string {
	if custom := strings.TrimSpace(os.Getenv("DOWNLOADS_DIR")); custom != "" {
		return custom
	}
	return filepath.Join(".", "downloads")
}

type semverTuple struct {
	major int
	minor int
	patch int
}

func (a semverTuple) greaterThan(b semverTuple) bool {
	if a.major != b.major {
		return a.major > b.major
	}
	if a.minor != b.minor {
		return a.minor > b.minor
	}
	return a.patch > b.patch
}

func parseExtensionVersion(pattern *regexp.Regexp, filename string) (semverTuple, string, bool) {
	m := pattern.FindStringSubmatch(filename)
	if len(m) != 4 {
		return semverTuple{}, "", false
	}
	major, err1 := strconv.Atoi(m[1])
	minor, err2 := strconv.Atoi(m[2])
	patch, err3 := strconv.Atoi(m[3])
	if err1 != nil || err2 != nil || err3 != nil {
		return semverTuple{}, "", false
	}
	return semverTuple{major: major, minor: minor, patch: patch},
		fmt.Sprintf("%d.%d.%d", major, minor, patch),
		true
}

// ResolveLatestSharedExtension scans dir for modern-translator-vX.Y.Z.zip and
// modern-translator-firefox-vX.Y.Z.zip archives and returns the highest semantic
// versions, falling back to the built-in defaults when none are found on disk.
func ResolveLatestSharedExtension(dir string) SharedExtensionInfo {
	fallback := SharedExtensionInfo{
		Version:     defaultExtensionVersion,
		Filename:    defaultExtensionFilename,
		DownloadURL: "/downloads/" + defaultExtensionFilename,
		Firefox: &SharedExtensionArtifact{
			Version:     defaultExtensionVersion,
			Filename:    defaultFirefoxExtensionFilename,
			DownloadURL: "/downloads/" + defaultFirefoxExtensionFilename,
		},
	}

	entries, err := os.ReadDir(dir)
	if err != nil {
		return fallback
	}

	var (
		foundChrome    bool
		bestChromeVer  semverTuple
		bestChrome     SharedExtensionInfo
		foundFirefox   bool
		bestFirefoxVer semverTuple
		bestFirefox    SharedExtensionArtifact
	)
	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		name := entry.Name()
		if ver, verStr, ok := parseExtensionVersion(chromeExtensionZipPattern, name); ok {
			if !foundChrome || ver.greaterThan(bestChromeVer) {
				info, statErr := entry.Info()
				var size, modTime int64
				if statErr == nil && info != nil {
					size = info.Size()
					modTime = info.ModTime().Unix()
				}
				foundChrome = true
				bestChromeVer = ver
				bestChrome = SharedExtensionInfo{
					Version:     verStr,
					Filename:    name,
					DownloadURL: "/downloads/" + name,
					Size:        size,
					UpdatedAt:   modTime,
				}
			}
			continue
		}

		if ver, verStr, ok := parseExtensionVersion(firefoxExtensionZipPattern, name); ok {
			if !foundFirefox || ver.greaterThan(bestFirefoxVer) {
				info, statErr := entry.Info()
				var size, modTime int64
				if statErr == nil && info != nil {
					size = info.Size()
					modTime = info.ModTime().Unix()
				}
				foundFirefox = true
				bestFirefoxVer = ver
				bestFirefox = SharedExtensionArtifact{
					Version:     verStr,
					Filename:    name,
					DownloadURL: "/downloads/" + name,
					Size:        size,
					UpdatedAt:   modTime,
				}
			}
		}
	}
	if !foundChrome && !foundFirefox {
		return fallback
	}
	if !foundChrome {
		bestChrome = SharedExtensionInfo{
			Version:     fallback.Version,
			Filename:    fallback.Filename,
			DownloadURL: fallback.DownloadURL,
		}
	}
	if foundFirefox {
		bestChrome.Firefox = &bestFirefox
	} else if !foundChrome {
		bestChrome.Firefox = fallback.Firefox
	}
	return bestChrome
}

func GetLatestSharedExtension(c *gin.Context) {
	info := ResolveLatestSharedExtension(SharedDownloadsDir())
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    info,
	})
}

func UploadSharedExtension(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxExtensionUploadBytes)

	fileHeader, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "missing or invalid file upload: " + err.Error(),
		})
		return
	}

	filename := filepath.Base(strings.TrimSpace(fileHeader.Filename))
	if !uploadExtensionZipPattern.MatchString(filename) {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "filename must match modern-translator-vX.Y.Z.zip or modern-translator-firefox-vX.Y.Z.zip",
		})
		return
	}

	src, err := fileHeader.Open()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "failed to open uploaded file: " + err.Error(),
		})
		return
	}
	defer src.Close()

	payload, err := io.ReadAll(io.LimitReader(src, maxExtensionUploadBytes+1))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "failed to read uploaded file: " + err.Error(),
		})
		return
	}
	if int64(len(payload)) > maxExtensionUploadBytes {
		c.JSON(http.StatusRequestEntityTooLarge, gin.H{
			"success": false,
			"message": "uploaded archive exceeds 25 MiB limit",
		})
		return
	}

	zr, err := zip.NewReader(bytes.NewReader(payload), int64(len(payload)))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "uploaded file is not a valid zip archive",
		})
		return
	}
	hasManifest := false
	for _, f := range zr.File {
		if f.Name == "manifest.json" {
			hasManifest = true
			break
		}
	}
	if !hasManifest {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "extension archive must contain manifest.json at the zip root",
		})
		return
	}

	dir := SharedDownloadsDir()
	if err := os.MkdirAll(dir, 0o755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "failed to prepare downloads directory",
		})
		return
	}

	tmp, err := os.CreateTemp(dir, ".upload-*.tmp")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "failed to create temporary file",
		})
		return
	}
	tmpPath := tmp.Name()
	cleanupTmp := true
	defer func() {
		if cleanupTmp {
			_ = os.Remove(tmpPath)
		}
	}()

	if _, err := tmp.Write(payload); err != nil {
		_ = tmp.Close()
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "failed to write uploaded archive",
		})
		return
	}
	if err := tmp.Chmod(0o644); err != nil {
		_ = tmp.Close()
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "failed to set archive permissions",
		})
		return
	}
	if err := tmp.Close(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "failed to close temporary file",
		})
		return
	}

	targetPath := filepath.Join(dir, filename)
	if err := os.Rename(tmpPath, targetPath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "failed to finalize uploaded archive",
		})
		return
	}
	cleanupTmp = false

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data": gin.H{
			"uploaded_filename": filename,
			"download_url":      "/downloads/" + filename,
			"size":              len(payload),
			"latest":            ResolveLatestSharedExtension(dir),
		},
	})
}

// ServeSharedDownload serves files under /downloads/:filename from the runtime
// downloads directory first, falling back to the embedded frontend build assets.
func ServeSharedDownload(frontendFS static.ServeFileSystem) gin.HandlerFunc {
	return func(c *gin.Context) {
		filename := strings.TrimSpace(c.Param("filename"))
		if filename == "" || strings.Contains(filename, "..") || !safeDownloadNamePattern.MatchString(filename) {
			c.Status(http.StatusNotFound)
			return
		}

		dir := SharedDownloadsDir()
		if filename == latestExtensionAlias {
			latest := ResolveLatestSharedExtension(dir)
			c.Header("Cache-Control", "no-cache")
			c.Redirect(http.StatusFound, latest.DownloadURL)
			return
		}
		if filename == latestFirefoxExtensionAlias {
			latest := ResolveLatestSharedExtension(dir)
			target := "/downloads/" + defaultFirefoxExtensionFilename
			if latest.Firefox != nil && latest.Firefox.DownloadURL != "" {
				target = latest.Firefox.DownloadURL
			}
			c.Header("Cache-Control", "no-cache")
			c.Redirect(http.StatusFound, target)
			return
		}

		diskPath := filepath.Join(dir, filename)
		if info, err := os.Stat(diskPath); err == nil && !info.IsDir() {
			c.Header("Cache-Control", "no-cache")
			if strings.HasSuffix(strings.ToLower(filename), ".zip") {
				c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
			}
			c.File(diskPath)
			return
		}

		embedPath := "/downloads/" + filename
		if frontendFS != nil && frontendFS.Exists("/", embedPath) {
			c.Header("Cache-Control", "no-cache")
			if strings.HasSuffix(strings.ToLower(filename), ".zip") {
				c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
			}
			http.FileServer(frontendFS).ServeHTTP(c.Writer, c.Request)
			return
		}

		c.Status(http.StatusNotFound)
	}
}
