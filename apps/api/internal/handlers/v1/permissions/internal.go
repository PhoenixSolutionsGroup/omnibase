package permissions

import (
	"errors"
	"io"
	"net/http"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	s3types "github.com/aws/aws-sdk-go-v2/service/s3/types"
	smithyhttp "github.com/aws/smithy-go/transport/http"
	"github.com/gin-gonic/gin"

	"api/internal/logger"
	permsvc "api/internal/services/permissions"
	namespaces "api/permissions"
)

const namespaceBundleKey = "internal/permissions.ts"

type InternalHandler struct {
	s3         *s3.Client
	bucketName string
}

func NewInternal(s3Client *s3.Client, bucketName string) *InternalHandler {
	return &InternalHandler{s3: s3Client, bucketName: bucketName}
}

func (h *InternalHandler) ServeBundle(c *gin.Context) {
	ctx := c.Request.Context()

	out, err := h.s3.GetObject(ctx, &s3.GetObjectInput{
		Bucket: aws.String(h.bucketName),
		Key:    aws.String(namespaceBundleKey),
	})
	if err == nil {
		defer out.Body.Close()
		body, readErr := io.ReadAll(out.Body)
		if readErr != nil {
			logger.Logger.Error("Failed to read namespace bundle", "error", readErr)
			c.String(http.StatusInternalServerError, "Failed to read namespace bundle")
			return
		}
		c.Data(http.StatusOK, "text/plain; charset=utf-8", body)
		return
	}

	if !isObjectNotFound(err) {
		logger.Logger.Error("Failed to fetch namespace bundle", "error", err)
		c.String(http.StatusInternalServerError, "Failed to fetch namespace bundle")
		return
	}

	bundle, err := embeddedNamespaceBundle()
	if err != nil {
		logger.Logger.Error("Failed to load embedded namespace bundle", "error", err)
		c.String(http.StatusInternalServerError, "Failed to load namespace bundle")
		return
	}
	c.Data(http.StatusOK, "text/plain; charset=utf-8", []byte(bundle))
}

func embeddedNamespaceBundle() (string, error) {
	requirements, err := namespaces.Load()
	if err != nil {
		return "", err
	}

	files := make(map[string]string, len(requirements.Files))
	for _, file := range requirements.Files {
		files[file.Name] = file.Contents
	}
	return permsvc.BuildNamespaceBundle(files), nil
}

func isObjectNotFound(err error) bool {
	var notFound *s3types.NotFound
	if errors.As(err, &notFound) {
		return true
	}
	var noSuchKey *s3types.NoSuchKey
	if errors.As(err, &noSuchKey) {
		return true
	}
	var responseErr *smithyhttp.ResponseError
	if errors.As(err, &responseErr) {
		return responseErr.HTTPStatusCode() == http.StatusNotFound
	}
	return false
}
