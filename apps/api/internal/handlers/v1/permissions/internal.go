package permissions

import (
	"context"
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

type objectGetter interface {
	GetObject(ctx context.Context, params *s3.GetObjectInput, optFns ...func(*s3.Options)) (*s3.GetObjectOutput, error)
}

type InternalHandler struct {
	s3         objectGetter
	bucketName string
}

func NewInternal(s3Client objectGetter, bucketName string) *InternalHandler {
	return &InternalHandler{s3: s3Client, bucketName: bucketName}
}

func (h *InternalHandler) ServeBundle(c *gin.Context) {
	bundle, found, err := h.deployedBundle(c.Request.Context())
	if err != nil {
		logger.Logger.Error("Failed to fetch deployed namespace bundle", "error", err)
		c.String(http.StatusInternalServerError, "Failed to fetch namespace bundle")
		return
	}
	if found {
		c.Data(http.StatusOK, "text/plain; charset=utf-8", []byte(bundle))
		return
	}

	bundle, err = embeddedNamespaceBundle()
	if err != nil {
		logger.Logger.Error("Failed to load embedded namespace bundle", "error", err)
		c.String(http.StatusInternalServerError, "Failed to load namespace bundle")
		return
	}
	c.Data(http.StatusOK, "text/plain; charset=utf-8", []byte(bundle))
}

func (h *InternalHandler) deployedBundle(ctx context.Context) (string, bool, error) {
	if h.s3 == nil || h.bucketName == "" {
		return "", false, nil
	}

	out, err := h.s3.GetObject(ctx, &s3.GetObjectInput{
		Bucket: aws.String(h.bucketName),
		Key:    aws.String(namespaceBundleKey),
	})
	if err != nil {
		if isObjectNotFound(err) {
			return "", false, nil
		}
		return "", false, err
	}
	defer out.Body.Close()

	body, err := io.ReadAll(out.Body)
	if err != nil {
		return "", false, err
	}
	return string(body), true, nil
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
