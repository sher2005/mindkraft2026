$(document).ready(function () {
  const eventDate = new Date("2026-03-27T09:00:00+05:30");
  const $navbar = $("#mainNav");
  const $form = $("#registrationForm");
  const $formWrap = $("#regFormWrap");
  const $successCard = $("#successCard");
  const $formAlert = $("#formAlert");
  const $submitBtn = $("#submitBtn");
  const originalSubmitText = $submitBtn.text();
  const $countdownWrap = $(".countdown-wrap");
  const $countdownStatus = $('<p class="countdown-status text-center text-white mt-4 mb-0 d-none"></p>');

  if ($countdownWrap.length) {
    $countdownWrap.after($countdownStatus);
  }

  const fields = {
    fullName: {
      $input: $("#fullName"),
      validate(value) {
        if (!value) return "Full name is required.";
        return "";
      }
    },
    email: {
      $input: $("#email"),
      validate(value) {
        if (!value) return "Email is required.";
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) return "Enter a valid email address.";
        return "";
      }
    },
    phone: {
      $input: $("#phone"),
      validate(value) {
        if (!value) return "Phone number is required.";
        if (!/^\d{10}$/.test(value)) return "Phone number must be exactly 10 digits.";
        return "";
      }
    },
    institution: {
      $input: $("#institution"),
      validate(value) {
        if (!value) return "Institution name is required.";
        return "";
      }
    },
    eventCategory: {
      $input: $("#eventCategory"),
      validate(value) {
        if (!value) return "Select an event category.";
        return "";
      }
    },
    participants: {
      $input: $("#participants"),
      validate(value) {
        if (!value) return "Number of participants is required.";
        const count = Number(value);
        if (!Number.isInteger(count) || count < 1 || count > 10) {
          return "Participants must be between 1 and 10.";
        }
        return "";
      }
    }
  };

  function setFieldState($input, message) {
    const $feedback = $input.siblings(".invalid-feedback").first();
    if (message) {
      $input.addClass("is-invalid");
      if ($feedback.length) {
        $feedback.text(message);
      }
      return false;
    }

    $input.removeClass("is-invalid");
    return true;
  }

  function validateField(fieldName) {
    const field = fields[fieldName];
    if (!field) return true;

    const rawValue = field.$input.val();
    const value = typeof rawValue === "string" ? rawValue.trim() : rawValue;
    const message = field.validate(value);
    return setFieldState(field.$input, message);
  }

  function validateForm() {
    let isValid = true;

    Object.keys(fields).forEach((fieldName) => {
      if (!validateField(fieldName)) {
        isValid = false;
      }
    });

    return isValid;
  }

  function showAlert(type, message) {
    $formAlert
      .removeClass("d-none alert-success alert-danger")
      .addClass(type)
      .text(message);
  }

  function hideAlert() {
    $formAlert.addClass("d-none").removeClass("alert-success alert-danger").text("");
  }

  function setSubmitting(isSubmitting) {
    if (isSubmitting) {
      $submitBtn
        .html('<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Submitting...')
        .prop("disabled", true);
      return;
    }

    $submitBtn.text(originalSubmitText).prop("disabled", false);
  }

  function populateSuccessCard(formData, registrationId) {
    $("#regId").text(registrationId || "Pending");
    $("#regName").text(formData.fullName);
    $("#regEvent").text(formData.eventCategory);
    $("#regParticipants").text(formData.participants);

    if (formData.teamName) {
      $("#regTeamName").text(formData.teamName);
      $("#teamNameDetail").removeClass("d-none");
    } else {
      $("#regTeamName").text("");
      $("#teamNameDetail").addClass("d-none");
    }
  }

  function showSuccessCard(formData, registrationId) {
    populateSuccessCard(formData, registrationId);
    hideAlert();
    $formWrap.addClass("d-none");
    $successCard.removeClass("d-none");
  }

  function resetRegistrationView() {
    $form[0].reset();
    hideAlert();
    $(".is-invalid").removeClass("is-invalid");
    $("#teamNameDetail").addClass("d-none");
    $("#regTeamName, #regId, #regName, #regEvent, #regParticipants").text("");
    $successCard.addClass("d-none");
    $formWrap.removeClass("d-none");
    $("#fullName").trigger("focus");
  }

  function updateCountdown() {
    const now = new Date();
    const diff = eventDate.getTime() - now.getTime();

    if (diff <= 0) {
      $countdownWrap.addClass("d-none");
      $countdownStatus
        .removeClass("d-none")
        .text("MindKraft 2026 was held on March 27-28, 2026.");
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    $("#cd-days").text(String(days).padStart(2, "0"));
    $("#cd-hours").text(String(hours).padStart(2, "0"));
    $("#cd-mins").text(String(mins).padStart(2, "0"));
    $("#cd-secs").text(String(secs).padStart(2, "0"));

    $countdownWrap.removeClass("d-none");
    $countdownStatus.addClass("d-none").text("");
  }

  function setupAnimations() {
    const animatedElements = document.querySelectorAll(
      ".event-card, .schedule-day, .gallery-card, .faq-item, .stat-item"
    );

    if (!("IntersectionObserver" in window)) {
      animatedElements.forEach((element) => element.classList.add("fade-in-up"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("fade-in-up");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.15
      }
    );

    animatedElements.forEach((element) => observer.observe(element));
  }

  Object.keys(fields).forEach((fieldName) => {
    const field = fields[fieldName];
    field.$input.on("input change blur", function () {
      validateField(fieldName);
    });
  });

  $(window).on("scroll", function () {
    if ($(this).scrollTop() > 50) {
      $navbar.addClass("scrolled");
    } else {
      $navbar.removeClass("scrolled");
    }
  });

  $(document).on("click", 'a[href^="#"]', function (event) {
    const href = $(this).attr("href");
    const $target = $(href);

    if (!$target.length) return;

    event.preventDefault();
    $("html, body").animate(
      {
        scrollTop: $target.offset().top - 70
      },
      500
    );
  });

  $(document).on("click", ".btn-event", function () {
    const eventName = $(this).data("event");

    if (eventName) {
      $("#eventCategory").val(eventName);
      validateField("eventCategory");
    }

    $("html, body").animate(
      {
        scrollTop: $("#register").offset().top - 70
      },
      500
    );

    $("#eventCategory").trigger("focus");
  });

  $("#registerAnother").on("click", function () {
    resetRegistrationView();
  });

  $form.on("submit", function (event) {
    event.preventDefault();
    hideAlert();

    if (!validateForm()) {
      showAlert("alert-danger", "Please correct the highlighted fields and try again.");
      return;
    }

    const formData = {
      fullName: $("#fullName").val().trim(),
      email: $("#email").val().trim(),
      phone: $("#phone").val().trim(),
      institution: $("#institution").val().trim(),
      department: $("#department").val().trim(),
      year: $("#year").val(),
      eventCategory: $("#eventCategory").val(),
      teamName: $("#teamName").val().trim(),
      participants: Number($("#participants").val()),
      message: $("#message").val().trim()
    };

    setSubmitting(true);

    $.ajax({
      url: "/api/register",
      type: "POST",
      contentType: "application/json",
      data: JSON.stringify(formData),
      success(response) {
        showSuccessCard(formData, response.registrationId);
      },
      error(xhr) {
        let errorMessage = "An error occurred. Please try again.";

        if (xhr.responseJSON) {
          if (Array.isArray(xhr.responseJSON.errors) && xhr.responseJSON.errors.length > 0) {
            errorMessage = xhr.responseJSON.errors.join(" ");
          } else if (xhr.responseJSON.message) {
            errorMessage = xhr.responseJSON.message;
          }
        }

        showAlert("alert-danger", errorMessage);
      },
      complete() {
        setSubmitting(false);
      }
    });
  });

  updateCountdown();
  if (eventDate.getTime() > Date.now()) {
    setInterval(updateCountdown, 1000);
  }

  setupAnimations();
});
