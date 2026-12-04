package email

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"

	"api/internal/logger"
)

var ErrMonthlyLimitExceeded = errors.New("email monthly limit exceeded")

type CapSource interface {
	MonthlyCap(ctx context.Context) int64
}

type StaticCap int64

func (c StaticCap) MonthlyCap(context.Context) int64 {
	return int64(c)
}

func (s *Service) reserve(ctx context.Context) (func(), error) {
	noop := func() {}
	if s.repo == nil || s.capSource == nil {
		return noop, nil
	}

	cap := s.capSource.MonthlyCap(ctx)
	if cap <= 0 {
		return noop, nil
	}

	sends, err := s.repo.ReserveEmailSend(ctx, cap)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			logger.Logger.Warn("email.monthly.limit_exceeded", "cap", cap)
			return noop, ErrMonthlyLimitExceeded
		}
		return noop, fmt.Errorf("reserve email send: %w", err)
	}

	logger.Logger.Debug("email.monthly.reserved", "sends", sends, "cap", cap)
	return func() {
		if err := s.repo.ReleaseEmailSend(context.WithoutCancel(ctx)); err != nil {
			logger.Logger.Warn("email.monthly.release_failed", "error", err)
		}
	}, nil
}
