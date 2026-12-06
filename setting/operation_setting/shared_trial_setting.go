package operation_setting

import (
	"math"
	"strconv"
	"strings"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/setting/config"
)

const (
	SharedTrialAmountCNYOptionKey          = "shared_trial_setting.amount_cny"
	SharedTrialRefillIntervalDaysOptionKey = "shared_trial_setting.refill_interval_days"
	DefaultSharedTrialAmountCNY            = 1.0
	MaxSharedTrialAmountCNY                = 10000.0
	DefaultSharedTrialRefillIntervalDays   = 7
	MaxSharedTrialRefillIntervalDays       = 3650
)

// SharedTrialSetting configures the quota amount (in CNY) and free refill
// cooldown (in days) for shared-portal free trial API keys.
type SharedTrialSetting struct {
	AmountCNY          float64 `json:"amount_cny"`
	RefillIntervalDays int     `json:"refill_interval_days"`
}

var sharedTrialSetting = SharedTrialSetting{
	AmountCNY:          DefaultSharedTrialAmountCNY,
	RefillIntervalDays: DefaultSharedTrialRefillIntervalDays,
}

func init() {
	config.GlobalConfig.Register("shared_trial_setting", &sharedTrialSetting)
}

func GetSharedTrialSetting() *SharedTrialSetting {
	return &sharedTrialSetting
}

func GetSharedTrialAmountCNY() float64 {
	amount := sharedTrialSetting.AmountCNY
	if math.IsNaN(amount) || math.IsInf(amount, 0) || amount <= 0 {
		return DefaultSharedTrialAmountCNY
	}
	return min(amount, MaxSharedTrialAmountCNY)
}

func GetSharedTrialRefillIntervalDays() int {
	days := sharedTrialSetting.RefillIntervalDays
	if days < 0 {
		return DefaultSharedTrialRefillIntervalDays
	}
	return min(days, MaxSharedTrialRefillIntervalDays)
}

// ValidateSharedTrialOption validates shared trial key configuration updates
// before they are persisted.
func ValidateSharedTrialOption(key, value string) error {
	switch key {
	case SharedTrialAmountCNYOptionKey:
		amount, err := strconv.ParseFloat(strings.TrimSpace(value), 64)
		if err != nil || math.IsNaN(amount) || math.IsInf(amount, 0) || amount <= 0 || amount > MaxSharedTrialAmountCNY {
			return common.NewMessage("Free trial key amount must be greater than 0 and at most 10000")
		}
	case SharedTrialRefillIntervalDaysOptionKey:
		days, err := strconv.Atoi(strings.TrimSpace(value))
		if err != nil || days < 0 || days > MaxSharedTrialRefillIntervalDays {
			return common.NewMessage("Free trial key reset days must be an integer between 0 and 3650")
		}
	}
	return nil
}
