$(document).ready(function () {
  function getDynamicStateErrorMessage($field) {
    const name = $field.attr("name")
    let $country

    if (name === "shippingState") {
      $country = $('[name="shippingCountry"]')
    } else if (name === "billingState") {
      $country = $('[name="billingCountry"]')
    } else {
      return null
    }

    const countryVal = ($country.val() || "").trim().toUpperCase()
    if (name === "shippingState") {
      if (countryVal === "CA" || countryVal === "ES") {
        return "Select your province."
      } else if (countryVal === "PT") {
        return "Select your district."
      } else if (countryVal === "GB") {
        return "Select your county."
      } else if (countryVal === "US") {
        return "Please select a state."
      }
    } else if (name === "billingState") {
      if (countryVal === "CA" || countryVal === "ES") {
        return "Please select your billing province."
      } else if (countryVal === "PT") {
        return "Please select your billing district."
      } else if (countryVal === "GB") {
        return "Please select your billing county."
      } else if (countryVal === "US") {
        return "Please select your billing state."
      }
    }

    return null
  }

  function getDynamicZipErrorMessage($field) {
    const name = $field.attr("name")
    let $country

    if (name === "shippingZip") {
      $country = $('[name="shippingCountry"]')
    } else if (name === "billingZip") {
      $country = $('[name="billingCountry"]')
    } else {
      return null
    }

    const countryVal = ($country.val() || "").trim().toUpperCase()
    if (name === "shippingZip") {
      if (countryVal === "CA" || countryVal === "ES" || countryVal === "PT") {
        return "Please enter your postal code."
      } else if (countryVal === "GB") {
        return "Please enter your postcode."
      } else {
        return "Please enter your ZIP code."
      }
    } else if (name === "billingZip") {
      if (countryVal === "CA" || countryVal === "ES" || countryVal === "PT") {
        return "Please enter your billing postal code."
      } else if (countryVal === "GB") {
        return "Please enter your billing postcode."
      } else {
        return "Please enter your billing ZIP code."
      }
    }
    return null
  }

  function updateZipLabelAndMessage($country) {
    const isShipping = $country.attr("name") === "shippingCountry"
    const $zipInput = isShipping
      ? $('[name="shippingZip"]')
      : $('[name="billingZip"]')
    if (!$zipInput.length) return

    const countryVal = ($country.val() || "").trim().toUpperCase()

    let labelText = "ZIP Code *"
    let placeholderText = "Zip Code"
    let maxLengthVal = 5
    let inputModeVal = "numeric"
    let typeVal = "tel"
    let patternVal = "[0-9]*"

    if (isShipping) {
      let $label = $('label[for="zip"]')
      if (!$label.length) $label = $('label[for="shippingZip"]')
      if (!$label.length) $label = $zipInput.prev("label")
      if (!$label.length) $label = $zipInput.next("label")
      if (!$label.length) $label = $zipInput.siblings("label")

      if (countryVal === "CA" || countryVal === "ES" || countryVal === "PT") {
        labelText = "Postal Code *"
        placeholderText = "Postal Code"
        if (countryVal === "CA") {
          maxLengthVal = 7
          inputModeVal = "text"
          typeVal = "text"
          patternVal = ""
        } else if (countryVal === "PT") {
          maxLengthVal = 8
          inputModeVal = "numeric"
          typeVal = "tel"
          patternVal = "[0-9\\-]*"
        } else {
          maxLengthVal = 5
          inputModeVal = "numeric"
          typeVal = "tel"
          patternVal = "[0-9]*"
        }
      } else if (countryVal === "GB") {
        labelText = "Postcode *"
        placeholderText = "Postcode"
        maxLengthVal = 8
        inputModeVal = "text"
        typeVal = "text"
        patternVal = ""
      } else {
        labelText = "ZIP Code *"
        placeholderText = "Zip Code"
        maxLengthVal = 5
        inputModeVal = "numeric"
        typeVal = "tel"
        patternVal = "[0-9]*"
      }

      if ($label.length) {
        $label.html(labelText)
      }
    } else {
      let $label = $('label[for="fields_zip_bill"]')
      if (!$label.length) $label = $('label[for="billingZip"]')
      if (!$label.length) $label = $zipInput.prev("label")
      if (!$label.length) $label = $zipInput.next("label")
      if (!$label.length) $label = $zipInput.siblings("label")

      if (countryVal === "CA" || countryVal === "ES" || countryVal === "PT") {
        labelText = "Postal Code"
        placeholderText = "Postal Code"
        if (countryVal === "CA") {
          maxLengthVal = 7
          inputModeVal = "text"
          typeVal = "text"
          patternVal = ""
        } else if (countryVal === "PT") {
          maxLengthVal = 8
          inputModeVal = "numeric"
          typeVal = "tel"
          patternVal = "[0-9\\-]*"
        } else {
          maxLengthVal = 5
          inputModeVal = "numeric"
          typeVal = "tel"
          patternVal = "[0-9]*"
        }
      } else if (countryVal === "GB") {
        labelText = "Postcode"
        placeholderText = "Postcode"
        maxLengthVal = 8
        inputModeVal = "text"
        typeVal = "text"
        patternVal = ""
      } else {
        labelText = "Zip Code:"
        placeholderText = "Zip Code"
        maxLengthVal = 5
        inputModeVal = "numeric"
        typeVal = "tel"
        patternVal = "[0-9]*"
      }

      if ($label.length) {
        $label.html(labelText)
      }
    }

    $zipInput.attr("maxlength", maxLengthVal)
    $zipInput.attr("placeholder", placeholderText)
    $zipInput.attr("inputmode", inputModeVal)
    $zipInput.attr("type", typeVal)
    if (patternVal) {
      $zipInput.attr("pattern", patternVal)
    } else {
      $zipInput.removeAttr("pattern")
    }

    const newZipMsg = getDynamicZipErrorMessage($zipInput)
    if (newZipMsg) {
      $zipInput.attr("data-error-message", newZipMsg)
    }
  }

  function updateStateLabelAndOption($country) {
    const isShipping = $country.attr("name") === "shippingCountry"
    const $stateSelect = isShipping
      ? $('[name="shippingState"]')
      : $('[name="billingState"]')
    if (!$stateSelect.length) return

    const countryVal = ($country.val() || "").trim().toUpperCase()

    let labelText = isShipping ? "State *" : "State"
    let optionText = "Select State"

    if (countryVal === "CA" || countryVal === "ES") {
      labelText = isShipping ? "Province *" : "Province"
      optionText = "Select Province"
    } else if (countryVal === "PT") {
      labelText = isShipping ? "District *" : "District"
      optionText = "Select District"
    } else if (countryVal === "GB") {
      labelText = isShipping ? "County *" : "County"
      optionText = "Select County"
    } else {
      labelText = isShipping ? "State *" : "State"
      optionText = "Select State"
    }

    let $label = isShipping
      ? $('label[for="state"], label[for="shippingState"]')
      : $('label[for="billingState"]')

    if (!$label.length) $label = $stateSelect.prev("label")
    if (!$label.length) $label = $stateSelect.next("label")
    if (!$label.length) $label = $stateSelect.siblings("label")
    if (!$label.length) $label = $stateSelect.parent().find("label")
    if (!$label.length)
      $label = $stateSelect
        .closest(".input_wrap, .frm-flds, .state-wrapper")
        .find("label")

    if ($label.length) {
      $label.html(labelText)
    }

    function setFirstOption() {
      let $firstOption = $stateSelect.find('option[value=""]')
      if (!$firstOption.length) {
        $firstOption = $stateSelect.find("option").first()
      }
      if (
        $firstOption.length &&
        (!$firstOption.val() || $firstOption.val() === "")
      ) {
        $firstOption.text(optionText)
      }
    }

    setFirstOption()
    setTimeout(setFirstOption, 50)
    setTimeout(setFirstOption, 250)

    const newMsg = getDynamicStateErrorMessage($stateSelect)
    if (newMsg) {
      $stateSelect.attr("data-error-message", newMsg)
      let $feedback = $stateSelect.next(".invalid-feedback")
      if (!$feedback.length && $stateSelect.parent().length) {
        $feedback = $stateSelect.parent().find(".invalid-feedback")
      }
      if ($feedback.length) {
        $feedback.text(newMsg)
      }
    }
  }

  function handleCountryUpdate($country, isUserChange = false) {
    const isShipping = $country.attr("name") === "shippingCountry"
    const $stateSelect = isShipping
      ? $('[name="shippingState"]')
      : $('[name="billingState"]')
    const $zipInput = isShipping
      ? $('[name="shippingZip"]')
      : $('[name="billingZip"]')

    if ($stateSelect.length) {
      $stateSelect.removeClass("has-error no-error")

      const $parent = $stateSelect.parent()
      if ($parent.length) {
        $parent.find(".error-message-inline").remove()
      }
      $stateSelect.next(".error-message-inline").remove()

      const newMsg = getDynamicStateErrorMessage($stateSelect)
      if (newMsg) {
        $stateSelect.attr("data-error-message", newMsg)
        let $feedback = $stateSelect.next(".invalid-feedback")
        if (!$feedback.length && $parent.length) {
          $feedback = $parent.find(".invalid-feedback")
        }
        if ($feedback.length) {
          $feedback.text(newMsg)
        }
      }
    }

    if ($zipInput.length) {
      if (isUserChange) {
        $zipInput.val("")
      }
      $zipInput.removeClass("has-error no-error")

      const $zipParent = $zipInput.parent()
      if ($zipParent.length) {
        $zipParent.find(".error-message-inline").remove()
      }
      $zipInput.next(".error-message-inline").remove()
    }

    updateZipLabelAndMessage($country)
    updateStateLabelAndOption($country)

    if (!isUserChange && $zipInput && $zipInput.length && $zipInput.val()) {
      formatAndMaskZipInput($zipInput)
    }
  }

  // Handle initial load
  $('[name="shippingCountry"], [name="billingCountry"]').each(function () {
    handleCountryUpdate($(this), false)
  })

  // Handle country change events (resets corresponding zip)
  $(document).on(
    "change input",
    '[name="shippingCountry"], [name="billingCountry"]',
    function () {
      handleCountryUpdate($(this), true)
    }
  )

  // Re-sync when billing address visibility is toggled
  $(document).on(
    "change",
    '#sameShippingBilling, [name="billingSameAsShipping"]',
    function () {
      const $billingCountry = $('[name="billingCountry"]')
      if ($billingCountry.length) {
        handleCountryUpdate($billingCountry)
      }
    }
  )

  // Sync state select first option if options are dynamically repopulated
  $(document).on(
    "change",
    '[name="shippingState"], [name="billingState"]',
    function () {
      const isShipping = $(this).attr("name") === "shippingState"
      const $country = isShipping
        ? $('[name="shippingCountry"]')
        : $('[name="billingCountry"]')
      if ($country.length) {
        const countryVal = ($country.val() || "").trim().toUpperCase()
        let optionText = "Select State"
        if (countryVal === "CA" || countryVal === "ES") {
          optionText = "Select Province"
        } else if (countryVal === "PT") {
          optionText = "Select District"
        } else if (countryVal === "GB") {
          optionText = "Select County"
        }
        let $firstOption = $(this).find('option[value=""]')
        if (!$firstOption.length) {
          $firstOption = $(this).find("option").first()
        }
        if (
          $firstOption.length &&
          (!$firstOption.val() || $firstOption.val() === "")
        ) {
          if ($firstOption.text() !== optionText) {
            $firstOption.text(optionText)
          }
        }
      }
    }
  )

  // UK Postcode Formatter / Masking Helper (Strict Structure: Letters first, then numbers, inward digit + letters)
  function formatUKPostcode(val) {
    if (!val) return ""
    let clean = val.toUpperCase().replace(/[^A-Z0-9\s]/g, "")

    // If user already typed a space e.g. "CT15 0HN"
    if (/\s/.test(clean)) {
      const parts = clean.split(/\s+/)
      let outwardRaw = parts[0].slice(0, 4)
      let inwardRaw = parts.slice(1).join("").slice(0, 3)

      let outward = ""
      for (let i = 0; i < outwardRaw.length; i++) {
        const c = outwardRaw[i]
        const len = outward.length
        if (len === 0 && /[A-Z]/.test(c)) outward += c
        else if (len === 1 && /[A-Z0-9]/.test(c)) outward += c
        else if (len >= 2 && /[A-Z0-9]/.test(c)) outward += c
      }

      let inward = ""
      for (let i = 0; i < inwardRaw.length; i++) {
        const c = inwardRaw[i]
        const len = inward.length
        if (len === 0 && /[0-9]/.test(c)) inward += c
        else if ((len === 1 || len === 2) && /[A-Z]/.test(c)) inward += c
      }

      if (inward.length > 0) {
        return (outward + " " + inward).slice(0, 8)
      } else {
        return (outward + (clean.endsWith(" ") ? " " : "")).slice(0, 5)
      }
    }

    // Continuous typing without space
    let raw = clean.replace(/[^A-Z0-9]/g, "").slice(0, 7)
    if (!raw) return ""

    let filtered = ""
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i]
      const len = filtered.length
      if (len === 0) {
        if (/[A-Z]/.test(c)) filtered += c
      } else if (len === 1) {
        if (/[A-Z0-9]/.test(c)) filtered += c
      } else if (len === 2) {
        if (/[0-9]/.test(c)) filtered += c
      } else if (len === 3) {
        if (/[A-Z0-9]/.test(c)) filtered += c
      } else if (len === 4) {
        if (/[A-Z0-9]/.test(c)) filtered += c
      } else if (len === 5 || len === 6) {
        if (/[A-Z]/.test(c)) filtered += c
      }
    }

    if (filtered.length <= 4) {
      if (/^[A-Z]\d\d[A-Z]$/.test(filtered)) {
        return filtered.slice(0, 2) + " " + filtered.slice(2)
      }
      return filtered
    }

    if (filtered.length === 5) {
      if (/^[A-Z]\d\d[A-Z]{2}$/.test(filtered)) {
        return filtered.slice(0, 2) + " " + filtered.slice(2)
      }
      if (/^[A-Z]{2}\d[\dA-Z]\d$/.test(filtered)) {
        return filtered.slice(0, 4) + " " + filtered.slice(4)
      }
      if (/^([A-Z]\d\d|[A-Z]\d[A-Z]|[A-Z]{2}\d)\d[A-Z]$/.test(filtered)) {
        return filtered.slice(0, 3) + " " + filtered.slice(3)
      }
      if (/^[A-Z]{2}\d\d/.test(filtered)) {
        return filtered.slice(0, 4) + " " + filtered.slice(4)
      }
      return filtered.slice(0, 3) + " " + filtered.slice(3)
    }

    if (filtered.length === 6) {
      if (/\d[A-Z]{2}$/.test(filtered)) {
        return filtered.slice(0, 3) + " " + filtered.slice(3)
      }
      return filtered.slice(0, 4) + " " + filtered.slice(4)
    }

    if (filtered.length === 7) {
      return filtered.slice(0, 4) + " " + filtered.slice(4)
    }

    return filtered
  }

  // Zip Code Input Masking & Formatting according to Country
  function formatAndMaskZipInput($input) {
    const name = $input.attr("name")
    let $country
    if (name === "shippingZip") {
      $country = $('[name="shippingCountry"]')
    } else if (name === "billingZip") {
      $country = $('[name="billingCountry"]')
    } else {
      return
    }

    const countryVal = ($country.val() || "").trim().toUpperCase()
    let val = $input.val()
    if (!val) return

    if (countryVal === "US" || countryVal === "ES" || countryVal === "DE") {
      // US / ES / DE: Up to 5 digits only
      val = val.replace(/\D/g, "").slice(0, 5)
    } else if (countryVal === "PT") {
      // PT: 3505-628 (4 digits, hyphen, 3 digits)
      val = val.replace(/\D/g, "").slice(0, 7)
      if (val.length > 4) {
        val = val.slice(0, 4) + "-" + val.slice(4)
      }
    } else if (countryVal === "CA") {
      // CA: A1A 1A1 (Letter, Digit, Letter, Space, Digit, Letter, Digit)
      val = val
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 6)
      let formatted = ""
      for (let i = 0; i < val.length; i++) {
        const char = val[i]
        const len = formatted.length
        if (len === 0 || len === 2 || len === 4) {
          // Letter positions: 0, 2, 4
          if (/[A-Z]/.test(char)) formatted += char
        } else {
          // Digit positions: 1, 3, 5
          if (/[0-9]/.test(char)) formatted += char
        }
      }
      if (formatted.length > 3) {
        formatted = formatted.slice(0, 3) + " " + formatted.slice(3)
      }
      val = formatted
    } else if (countryVal === "GB") {
      // GB: UK Postcode format (e.g. CT15 0HN, SK12 3NL, SW1A 1AA, CR2 6XH)
      val = formatUKPostcode(val)
    }

    if ($input.val() !== val) {
      const el = $input[0]
      const prevCursor = el ? el.selectionStart : val.length
      const isAtEnd = el ? prevCursor >= $input.val().length : true
      $input.val(val)
      if (el && typeof el.setSelectionRange === "function") {
        if (isAtEnd) {
          el.setSelectionRange(val.length, val.length)
        } else {
          const nextPos = Math.min(prevCursor, val.length)
          el.setSelectionRange(nextPos, nextPos)
        }
      }
    }
  }

  // Country-based validation logic for UnifyValidator
  function validateZipByCountry($field) {
    const name = $field.attr("name")
    if (name !== "shippingZip" && name !== "billingZip") return null

    let $country =
      name === "shippingZip"
        ? $('[name="shippingCountry"]')
        : $('[name="billingCountry"]')
    const countryVal = ($country.val() || "").trim().toUpperCase()
    const val = ($field.val() || "").trim()

    if (!val) return null // Required check handled by UnifyValidator / default required rule

    if (countryVal === "US" || countryVal === "DE") {
      if (!/^\d{5}$/.test(val)) {
        return "Please enter a valid 5-digit ZIP code."
      }
    } else if (countryVal === "ES") {
      if (!/^\d{5}$/.test(val)) {
        return "Please enter a valid 5-digit postal code."
      }
    } else if (countryVal === "PT") {
      if (!/^\d{4}-\d{3}$/.test(val)) {
        return "Please enter a valid Portuguese postal code (e.g. 3505-628)."
      }
    } else if (countryVal === "CA") {
      if (!/^[A-Z]\d[A-Z] \d[A-Z]\d$/i.test(val)) {
        return "Please enter a valid Canadian postal code (e.g. K1A 0B1)."
      }
    } else if (countryVal === "GB") {
      // Standard UK Postcode regex validation
      const ukRegex = /^(GIR 0AA|[A-Z]{1,2}\d[A-Z\d]? \d[A-Z]{2})$/i
      if (!ukRegex.test(val)) {
        return "Please enter a valid UK postcode (e.g. CT15 0HN)."
      }
    }

    return null
  }

  $(document).on(
    "input change blur",
    '[name="shippingZip"], [name="billingZip"]',
    function () {
      formatAndMaskZipInput($(this))
    }
  )

  // Handle backspacing cleanly over the auto-inserted space or hyphen
  $(document).on(
    "keydown",
    '[name="shippingZip"], [name="billingZip"]',
    function (e) {
      const $input = $(this)
      const name = $input.attr("name")
      const $country =
        name === "shippingZip"
          ? $('[name="shippingCountry"]')
          : $('[name="billingCountry"]')
      const countryVal = ($country.val() || "").trim().toUpperCase()

      if (
        e.key === "Backspace" &&
        (countryVal === "CA" || countryVal === "GB" || countryVal === "PT")
      ) {
        const val = this.value
        const start = this.selectionStart
        const end = this.selectionEnd
        if (
          start === end &&
          start > 0 &&
          (val[start - 1] === " " || val[start - 1] === "-")
        ) {
          e.preventDefault()
          this.value = val.slice(0, start - 1) + val.slice(start)
          this.setSelectionRange(start - 1, start - 1)
        }
      }
    }
  )

  // =========================================================================
  // Expiration Date Masking, Formatting & Hidden Fields Sync
  // =========================================================================

  let isExpiryDeleting = false

  function formatExpirationDate(val, isDeleting) {
    let raw = (val || "").replace(/\D/g, "")
    if (raw.length === 0) return ""

    // Handle 6-digit autocomplete/pasted format e.g. 052029 -> 0529
    if (raw.length === 6 && raw.slice(2, 4) === "20") {
      raw = raw.slice(0, 2) + raw.slice(4, 6)
    }

    raw = raw.slice(0, 4)

    if (raw.length === 1) {
      if (raw[0] > "1") {
        return "0" + raw[0] + " / "
      }
      return raw
    }

    let month = raw.slice(0, 2)
    let m = parseInt(month, 10)
    if (m === 0) {
      month = "01"
    } else if (m > 12) {
      month = "12"
    }

    let year = raw.slice(2, 4)
    if (year.length > 0) {
      return month + " / " + year
    } else if (!isDeleting) {
      return month + " / "
    } else {
      return month
    }
  }

  function setSelectOrInputValue($field, val) {
    if (!$field || !$field.length) return
    if ($field.is("select")) {
      if (val && $field.find(`option[value="${val}"]`).length === 0) {
        $field.append(new Option(val, val, true, true))
      }
      $field.val(val).trigger("change")
    } else {
      $field.val(val).trigger("change")
    }
  }

  function syncExpiryHiddenFields(val) {
    const digits = (val || "").replace(/\D/g, "")
    const $monthField = $('[name="expmonth"]')
    const $yearField = $('[name="expyear"]')

    let month = ""
    let year = ""

    if (digits.length >= 2) {
      let m = parseInt(digits.slice(0, 2), 10)
      if (m >= 1 && m <= 12) {
        month = digits.slice(0, 2)
      }
    }

    if (digits.length >= 4) {
      year = digits.slice(2, 4)
    }

    setSelectOrInputValue($monthField, month)
    setSelectOrInputValue($yearField, year)
  }

  function validateExpirationDate(val) {
    if (!val || !val.trim()) {
      return "Please enter your card expiry date."
    }

    const trimmed = val.trim()
    const match = trimmed.match(/^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/)
    if (!match) {
      const raw = trimmed.replace(/\D/g, "")
      if (raw.length < 4) {
        return "Please enter a complete expiry date (MM / YY)."
      }
      const m = parseInt(raw.slice(0, 2), 10)
      if (m < 1 || m > 12) {
        return "Please enter a valid expiration month (01-12)."
      }
      return "Please enter a valid expiry date (MM / YY)."
    }

    const month = parseInt(match[1], 10)
    const year = parseInt(match[2], 10)

    const now = new Date()
    const currentYear = now.getFullYear() % 100
    const currentMonth = now.getMonth() + 1

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return "Card has expired. Please enter a valid expiry date."
    }

    if (year > currentYear + 30) {
      return "Please enter a valid expiration year."
    }

    return null
  }

  function handleExpirationDateInput($input) {
    const el = $input[0]
    const prevVal = $input.val()
    const prevCursor = el ? el.selectionStart : prevVal.length
    const isAtEnd = prevCursor === prevVal.length

    const formatted = formatExpirationDate(prevVal, isExpiryDeleting)
    if (prevVal !== formatted) {
      $input.val(formatted)
      if (el) {
        if (isAtEnd) {
          el.setSelectionRange(formatted.length, formatted.length)
        } else {
          const nextPos = Math.min(prevCursor, formatted.length)
          el.setSelectionRange(nextPos, nextPos)
        }
      }
    }
    syncExpiryHiddenFields(formatted)
  }

  $(document).on("keydown", '[name="expirationDate"]', function (e) {
    isExpiryDeleting = e.key === "Backspace" || e.key === "Delete"

    if (e.key === "Backspace") {
      const val = this.value
      const start = this.selectionStart
      const end = this.selectionEnd
      if (start === end) {
        if (start === 5 && val.slice(2, 5) === " / ") {
          e.preventDefault()
          this.value = val.slice(0, 2)
          this.setSelectionRange(2, 2)
          syncExpiryHiddenFields(this.value)
          return
        } else if (start === 4 && val.slice(2, 4) === " /") {
          e.preventDefault()
          this.value = val.slice(0, 2)
          this.setSelectionRange(2, 2)
          syncExpiryHiddenFields(this.value)
          return
        }
      }
    }
  })

  $(document).on("input", '[name="expirationDate"]', function () {
    handleExpirationDateInput($(this))
  })

  $(document).on("paste", '[name="expirationDate"]', function (e) {
    const $this = $(this)
    setTimeout(function () {
      handleExpirationDateInput($this)
    }, 10)
  })

  $(document).on("blur", '[name="expirationDate"]', function () {
    const val = $(this).val().trim()
    const digits = val.replace(/\D/g, "")
    if (digits.length === 1) {
      const formatted = "0" + digits + " / "
      $(this).val(formatted)
      syncExpiryHiddenFields(formatted)
    }
  })

  // Initialize expiration date on page load if value exists
  const $initExpInput = $('[name="expirationDate"]')
  if ($initExpInput.length && $initExpInput.val()) {
    handleExpirationDateInput($initExpInput)
  }

  // =========================================================================
  // Card Number Dynamic Length, Numeric Restriction (15-19 digits) & Validation
  // =========================================================================

  function handleCardNumberInput($input) {
    const el = $input[0]
    const prevVal = $input.val() || ""
    const prevCursor = el ? el.selectionStart : prevVal.length
    const digits = prevVal.replace(/\D/g, "").slice(0, 19)

    $input.attr("maxlength", 19)
    $input.attr("inputmode", "numeric")
    $input.attr("pattern", "[0-9]*")

    if (prevVal !== digits) {
      $input.val(digits)
      if (el && typeof el.setSelectionRange === "function") {
        const nextPos = Math.min(prevCursor, digits.length)
        el.setSelectionRange(nextPos, nextPos)
      }
    }
  }

  function validateCardNumber($field) {
    const val = ($field.val() || "").trim()
    if (!val) return null // handled by default required validation

    const digits = val.replace(/\D/g, "")
    if (digits.length < 15 || digits.length > 19) {
      return "Please enter a valid card number."
    }
    return null
  }

  $(document).on(
    "input change blur",
    '[name="creditCardNumber"], [name="cardNumber"], #cardNumber',
    function () {
      handleCardNumberInput($(this))
    }
  )

  const $initCardInput = $(
    '[name="creditCardNumber"], [name="cardNumber"], #cardNumber'
  )
  if ($initCardInput.length) {
    handleCardNumberInput($initCardInput)
  }

  // =========================================================================
  // CVV Dynamic Length & Masking (Amex = 4 digits, Otherwise = 3 digits)
  // =========================================================================

  function getCardType() {
    const $cardType = $('[name="creditCardType"], #creditCardType')
    const val = ($cardType.val() || "").trim().toLowerCase()
    if (val) return val

    const cardNum = (
      $(
        '[name="creditCardNumber"], [name="cardNumber"], #creditCardNumber, #cardNumber'
      ).val() || ""
    ).replace(/\D/g, "")
    if (/^3[47]/.test(cardNum)) {
      return "amex"
    }
    return ""
  }

  function isAmexCard() {
    const val = getCardType()
    return (
      val === "amex" ||
      val === "american-express" ||
      val === "americanexpress" ||
      val === "american express"
    )
  }

  function updateCVVConstraints() {
    const $cvv = $('[name="CVV"], [name="cvv"], #cvv')
    if (!$cvv.length) return

    const isAmex = isAmexCard()
    const maxLen = isAmex ? 4 : 3

    $cvv.attr("maxlength", maxLen)
    $cvv.attr("inputmode", "numeric")
    $cvv.attr("pattern", "[0-9]*")

    let val = ($cvv.val() || "").replace(/\D/g, "")
    if (val.length > maxLen) {
      val = val.slice(0, maxLen)
    }
    if ($cvv.val() !== val) {
      $cvv.val(val)
    }

    const errorMsg = isAmex
      ? "Please enter a valid 4 digit CVV code."
      : "Please enter a valid 3 digit CVV code."
    $cvv.attr("data-error-message", errorMsg)
  }

  function validateCVV($field) {
    const val = ($field.val() || "").trim()
    if (!val) return null // handled by default required validation

    const isAmex = isAmexCard()
    if (isAmex) {
      if (!/^\d{4}$/.test(val)) {
        return "Please enter a valid 4-digit CVV code."
      }
    } else {
      if (!/^\d{3}$/.test(val)) {
        return "Please enter a valid 3-digit CVV code."
      }
    }
    return null
  }

  // Event listeners for CVV formatting & numeric-only input
  $(document).on(
    "input change blur",
    '[name="CVV"], [name="cvv"], #cvv',
    function () {
      updateCVVConstraints()
    }
  )

  // Event listeners when card type or card number changes
  $(document).on(
    "change input",
    '[name="creditCardType"], #creditCardType, [name="creditCardNumber"], [name="cardNumber"], #creditCardNumber, #cardNumber',
    function () {
      updateCVVConstraints()
    }
  )

  // =========================================================================
  // Payment Method Switching (PayPal vs Credit Card)
  // =========================================================================

  function handlePaymentMethodChange() {
    const $selectedRadio = $('input[name="cctype"]:checked')
    const paymentVal = ($selectedRadio.val() || "").trim().toLowerCase()
    const $creditCardType = $('[name="creditCardType"], #creditCardType')
    const $removableFields = $(".cb-remove-class")

    if (paymentVal === "paypal") {
      // 1. Remove required class from fields with cb-remove-class
      $removableFields.removeClass("required")
      $removableFields.removeAttr("required")

      // 2. Remove has-error class from removable fields and card fields
      $removableFields.removeClass("has-error")
      $(".credit-card, .billing-cvv, .pay-method-fields")
        .find(".has-error")
        .removeClass("has-error")
      $(
        '[name="creditCardNumber"], [name="cardNumber"], #cardNumber, [name="expirationDate"], #expirationDate, [name="CVV"], [name="cvv"], #cvv'
      ).removeClass("has-error")

      // 3. Remove inline error messages and overlays
      $(".error-message-inline").remove()
      $(".cb-remove-class")
        .parent()
        .find(".error-message-inline, .invalid-feedback")
        .remove()
      $("#error_handler_overlay").remove()

      // 4. Set creditCardType select value to "paypal"
      if ($creditCardType.length) {
        if ($creditCardType.is("select")) {
          if (!$creditCardType.find('option[value="paypal"]').length) {
            $creditCardType.append(new Option("PayPal", "paypal", true, true))
          }
          $creditCardType.val("paypal").trigger("change")
        } else {
          $creditCardType.val("paypal").trigger("change")
        }
      }
    } else {
      // 1. Restore required class on fields with cb-remove-class
      $removableFields.addClass("required")

      // 2. Reset creditCardType away from "paypal" if it was set to paypal
      if ($creditCardType.length && $creditCardType.val() === "paypal") {
        const defaultCard = getCardType() || ""
        $creditCardType.val(defaultCard).trigger("change")
      }
    }
  }

  $(document).on("change input", 'input[name="cctype"]', function () {
    handlePaymentMethodChange()
  })

  // Initial check on load
  updateCVVConstraints()
  handlePaymentMethodChange()

  // =========================================================================
  // Email Validation (RFC compliant, e.g. xyz@xyz.com)
  // =========================================================================

  function validateEmail($field) {
    const val = ($field.val() || "").trim()
    if (!val) return null // handled by default required validation

    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/
    if (!emailRegex.test(val)) {
      return "Please enter a valid email address."
    }
    return null
  }

  // =========================================================================
  // UnifyValidator Configuration & Hooks
  // =========================================================================

  if (window.UnifyValidator) {
    window.UnifyValidator.setOptions({
      validateField($field) {
        const name = $field.attr("name")

        if (
          name === "email" ||
          name === "fields_email" ||
          name === "emailAddress" ||
          $field.attr("id") === "email" ||
          $field.data("validate") === "email"
        ) {
          const val = ($field.val() || "").trim()
          if (!val) {
            return null // fallback to default required validation
          }
          const emailError = validateEmail($field)
          if (emailError) {
            this.showFieldError($field, emailError)
            return false
          }
          this.showFieldSuccess($field)
          return true
        }

        if (name === "shippingZip" || name === "billingZip") {
          const zipError = validateZipByCountry($field)
          if (zipError) {
            this.showFieldError($field, zipError)
            return false
          }
        }

        if (
          name === "creditCardNumber" ||
          name === "cardNumber" ||
          $field.attr("id") === "cardNumber" ||
          $field.data("validate") === "cardNumber"
        ) {
          const val = ($field.val() || "").trim()
          if (!val) {
            return null // fallback to default required validation
          }
          const cardError = validateCardNumber($field)
          if (cardError) {
            this.showFieldError($field, cardError)
            return false
          }
          this.showFieldSuccess($field)
          return true
        }

        if (name === "expirationDate") {
          const val = ($field.val() || "").trim()
          if (!val) {
            return null // fallback to default required validation
          }
          const expiryError = validateExpirationDate(val)
          if (expiryError) {
            this.showFieldError($field, expiryError)
            return false
          }
          syncExpiryHiddenFields(val)
          this.showFieldSuccess($field)
          return true
        }

        if (
          name === "CVV" ||
          name === "cvv" ||
          $field.attr("id") === "cvv" ||
          $field.data("validate") === "cvv"
        ) {
          const val = ($field.val() || "").trim()
          if (!val) {
            return null // fallback to default required validation
          }
          const cvvError = validateCVV($field)
          if (cvvError) {
            this.showFieldError($field, cvvError)
            return false
          }
          this.showFieldSuccess($field)
          return true
        }

        return null
      },

      getErrorMessage($field, defaultMsg) {
        const name = $field.attr("name")

        if (
          name === "email" ||
          name === "fields_email" ||
          name === "emailAddress" ||
          $field.attr("id") === "email" ||
          $field.data("validate") === "email"
        ) {
          const val = ($field.val() || "").trim()
          if (!val) {
            return "Please enter a valid email id."
          }
          const emailError = validateEmail($field)
          if (emailError) {
            return emailError
          }
        }

        const customStateMsg = getDynamicStateErrorMessage($field)
        if (customStateMsg) {
          return customStateMsg
        }

        if (name === "shippingZip" || name === "billingZip") {
          const val = ($field.val() || "").trim()
          if (!val) {
            const customZipMsg = getDynamicZipErrorMessage($field)
            if (customZipMsg) {
              return customZipMsg
            }
          } else {
            const zipFormatError = validateZipByCountry($field)
            if (zipFormatError) {
              return zipFormatError
            }
          }
        }

        if (
          name === "creditCardNumber" ||
          name === "cardNumber" ||
          $field.attr("id") === "cardNumber" ||
          $field.data("validate") === "cardNumber"
        ) {
          const val = ($field.val() || "").trim()
          if (!val) {
            return "Please enter your card number."
          }
          const cardError = validateCardNumber($field)
          if (cardError) {
            return cardError
          }
        }

        if (name === "expirationDate") {
          const val = ($field.val() || "").trim()
          const expiryError = validateExpirationDate(val)
          if (expiryError) {
            return expiryError
          }
        }

        if (
          name === "CVV" ||
          name === "cvv" ||
          $field.attr("id") === "cvv" ||
          $field.data("validate") === "cvv"
        ) {
          const val = ($field.val() || "").trim()
          const isAmex = isAmexCard()
          if (!val) {
            return isAmex
              ? "Please enter a valid 4-digit CVV code."
              : "Please enter a valid 3-digit CVV code."
          }
          const cvvError = validateCVV($field)
          if (cvvError) {
            return cvvError
          }
        }

        return defaultMsg
      },

      showFieldError($field, msg) {
        $field.removeClass("no-error").addClass("has-error")

        const name = $field.attr("name")
        const val = ($field.val() || "").trim()

        if (
          name === "email" ||
          name === "fields_email" ||
          name === "emailAddress" ||
          $field.attr("id") === "email" ||
          $field.data("validate") === "email"
        ) {
          const overrideEmailMsg = validateEmail($field)
          if (overrideEmailMsg) {
            msg = overrideEmailMsg
          } else if (!val) {
            msg = "Please enter a valid email id."
          }
        } else if (name === "shippingState" || name === "billingState") {
          const overrideMsg = getDynamicStateErrorMessage($field)
          if (overrideMsg) {
            msg = overrideMsg
          }
        } else if (name === "shippingZip" || name === "billingZip") {
          if (!val) {
            const overrideZipMsg = getDynamicZipErrorMessage($field)
            if (overrideZipMsg) {
              msg = overrideZipMsg
            }
          } else {
            const zipFormatError = validateZipByCountry($field)
            if (zipFormatError) {
              msg = zipFormatError
            }
          }
        } else if (
          name === "creditCardNumber" ||
          name === "cardNumber" ||
          $field.attr("id") === "cardNumber" ||
          $field.data("validate") === "cardNumber"
        ) {
          const overrideCardMsg = validateCardNumber($field)
          if (overrideCardMsg) {
            msg = overrideCardMsg
          } else if (!val) {
            msg = "Please enter your card number."
          }
        } else if (name === "expirationDate") {
          const overrideExpiryMsg = validateExpirationDate($field.val())
          if (overrideExpiryMsg) {
            msg = overrideExpiryMsg
          }
        } else if (
          name === "CVV" ||
          name === "cvv" ||
          $field.attr("id") === "cvv" ||
          $field.data("validate") === "cvv"
        ) {
          const overrideCvvMsg = validateCVV($field)
          if (overrideCvvMsg) {
            msg = overrideCvvMsg
          } else if (!val) {
            msg = isAmexCard()
              ? "Please enter a valid 4-digit CVV code."
              : "Please enter a valid 3-digit CVV code."
          }
        }

        if (this.display_error_type === "inline") {
          $field.next(".error-message-inline").remove()
          $field.after(
            `<span class="error-message-inline" style="color:red; font-size: 12px; display:block; margin-top: 4px;">${msg}</span>`
          )
        }

        return true
      },

      showFieldSuccess($field) {
        $field.removeClass("has-error")
        $field.next(".error-message-inline").remove()
        return true
      },
    })
  }
})
