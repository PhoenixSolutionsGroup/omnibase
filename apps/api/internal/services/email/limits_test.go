package email

import (
	"context"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"

	repository_mocks "api/internal/mocks/repository"
)

type fixedCap int64

func (c fixedCap) MonthlyCap(context.Context) int64 {
	return int64(c)
}

func TestReserveSkipsWithoutCap(t *testing.T) {
	svc := &Service{repo: repository_mocks.NewMockQuerier(t), capSource: fixedCap(0)}

	release, err := svc.reserve(context.Background())
	require.NoError(t, err)
	release()
}

func TestReserveSkipsWithoutRepo(t *testing.T) {
	svc := &Service{capSource: fixedCap(100)}

	release, err := svc.reserve(context.Background())
	require.NoError(t, err)
	release()
}

func TestReserveReservesAndReleases(t *testing.T) {
	repo := repository_mocks.NewMockQuerier(t)
	repo.EXPECT().ReserveEmailSend(mock.Anything, int64(100)).Return(int64(1), nil)
	repo.EXPECT().ReleaseEmailSend(mock.Anything).Return(nil)

	svc := &Service{repo: repo, capSource: fixedCap(100)}

	release, err := svc.reserve(context.Background())
	require.NoError(t, err)
	release()
}

func TestReserveRejectsOverLimit(t *testing.T) {
	repo := repository_mocks.NewMockQuerier(t)
	repo.EXPECT().ReserveEmailSend(mock.Anything, int64(100)).Return(int64(0), pgx.ErrNoRows)

	svc := &Service{repo: repo, capSource: fixedCap(100)}

	_, err := svc.reserve(context.Background())
	assert.ErrorIs(t, err, ErrMonthlyLimitExceeded)
}
