// Professional ResumeCraft Pro JavaScript
$(document).ready(function () {
    // Form validation and enhancement
    initializeFormValidation();
    
    // Resume form submission
    $('#resume-form').submit(function (e) {
        e.preventDefault();
        generateResume();
    });

    // Download functionality
    $('#download-btn').click(function () {
        downloadResume();
    });

    // Print functionality
    $('#print-btn').click(function () {
        printResume();
    });

    // Auto-save functionality
    initializeAutoSave();
});

// Initialize form validation
function initializeFormValidation() {
    // Real-time validation
    $('input[required], textarea[required]').on('blur', function() {
        validateField($(this));
    });

    // Email validation
    $('#email').on('input', function() {
        const email = $(this).val();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (email && !emailRegex.test(email)) {
            showFieldError($(this), 'Please enter a valid email address');
        } else {
            clearFieldError($(this));
        }
    });

    // Phone validation
    $('#phone').on('input', function() {
        const phone = $(this).val();
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        
        if (phone && !phoneRegex.test(phone.replace(/\s/g, ''))) {
            showFieldError($(this), 'Please enter a valid phone number');
        } else {
            clearFieldError($(this));
        }
    });

    // URL validation for LinkedIn and GitHub
    $('#linkedin, #github').on('input', function() {
        const url = $(this).val();
        const urlRegex = /^https?:\/\/.+/;
        
        if (url && !urlRegex.test(url)) {
            showFieldError($(this), 'Please enter a valid URL starting with http:// or https://');
        } else {
            clearFieldError($(this));
        }
    });
}

// Validate individual field
function validateField($field) {
    const value = $field.val().trim();
    const isRequired = $field.prop('required');
    
    if (isRequired && !value) {
        showFieldError($field, 'This field is required');
        return false;
    } else {
        clearFieldError($field);
        return true;
    }
}

// Show field error
function showFieldError($field, message) {
    clearFieldError($field);
    $field.addClass('is-invalid');
    $field.after(`<div class="invalid-feedback">${message}</div>`);
}

// Clear field error
function clearFieldError($field) {
    $field.removeClass('is-invalid');
    $field.siblings('.invalid-feedback').remove();
}

// Generate professional resume
function generateResume() {
    // Validate all required fields
    let isValid = true;
    $('input[required], textarea[required]').each(function() {
        if (!validateField($(this))) {
            isValid = false;
        }
    });

    if (!isValid) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }

    // Show loading state
    const $submitBtn = $('button[type="submit"]');
    const originalText = $submitBtn.html();
    $submitBtn.addClass('loading').prop('disabled', true);

    // Collect form data
    const resumeData = collectFormData();

    // Send data to Flask backend
    fetch('/api/generate-resume', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(resumeData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Store resume ID for download functionality
            window.currentResumeId = data.resume_id;
            
            // Generate HTML from formatted content
            const resumeHtml = generateResumeHTMLFromFormatted(data.formatted_content);
            
            $('#resume').html(resumeHtml);
            $('#resume-preview-card').fadeIn(500);
            
            // Update progress indicator
            updateProgressIndicator(2);
            
            // Scroll to resume preview
            $('html, body').animate({
                scrollTop: $('#resume-preview-card').offset().top - 100
            }, 500);
            
            showNotification('Resume generated successfully!', 'success');
            
            // Show AI suggestions if available
            if (data.ai_suggestions && Object.keys(data.ai_suggestions).length > 0) {
                showAISuggestions(data.ai_suggestions);
            }
        } else {
            showNotification(data.error || 'Error generating resume. Please try again.', 'error');
        }
    })
    .catch(error => {
        console.error('Error generating resume:', error);
        showNotification('Error connecting to server. Please try again.', 'error');
    })
    .finally(() => {
        // Reset button state
        $submitBtn.removeClass('loading').prop('disabled', false).html(originalText);
    });
}

// Collect form data
function collectFormData() {
    return {
        name: $('#name').val().trim(),
        email: $('#email').val().trim(),
        phone: $('#phone').val().trim(),
        linkedin: $('#linkedin').val().trim(),
        github: $('#github').val().trim(),
        profile: $('#profile').val().trim(),
        workExperience: $('#work-experience').val().trim(),
        education: $('#education').val().trim(),
        skills: $('#skills').val().trim(),
        projects: $('#projects').val().trim(),
        certificates: $('#certificates').val().trim()
    };
}

// Generate professional resume HTML
function generateResumeHTML(data) {
    const skillsArray = data.skills.split(',').map(skill => skill.trim()).filter(skill => skill);
    const skillsHtml = skillsArray.map(skill => `<span class="skill-tag">${skill}</span>`).join('');
    
    return `
        <div class="resume">
            <!-- Header -->
            <div class="text-center mb-4">
                <h2>${data.name}</h2>
                <div class="contact-info">
                    <p><i class="fas fa-envelope"></i> ${data.email}</p>
                    <p><i class="fas fa-phone"></i> ${data.phone}</p>
                    ${data.linkedin ? `<p><i class="fab fa-linkedin"></i> <a href="${data.linkedin}" target="_blank">${data.linkedin}</a></p>` : ''}
                    ${data.github ? `<p><i class="fab fa-github"></i> <a href="${data.github}" target="_blank">${data.github}</a></p>` : ''}
                </div>
            </div>

            <!-- Professional Summary -->
            <div class="mb-4">
                <h3>Professional Summary</h3>
                <p>${data.profile}</p>
            </div>

            <!-- Skills -->
            <div class="mb-4">
                <h3>Skills & Competencies</h3>
                <div class="skills">
                    ${skillsHtml}
                </div>
            </div>

            <!-- Work Experience -->
            <div class="mb-4">
                <h3>Professional Experience</h3>
                <div class="experience-content">
                    ${formatTextContent(data.workExperience)}
                </div>
            </div>

            <!-- Education -->
            <div class="mb-4">
                <h3>Education</h3>
                <div class="education-content">
                    ${formatTextContent(data.education)}
                </div>
            </div>

            <!-- Projects -->
            <div class="mb-4">
                <h3>Key Projects & Achievements</h3>
                <div class="projects-content">
                    ${formatTextContent(data.projects)}
                </div>
            </div>

            ${data.certificates ? `
            <!-- Certifications -->
            <div class="mb-4">
                <h3>Certifications & Awards</h3>
                <div class="certifications-content">
                    ${formatTextContent(data.certificates)}
                </div>
            </div>
            ` : ''}
        </div>
    `;
}

// Format text content with proper line breaks
function formatTextContent(text) {
    return text.split('\n').map(line => {
        const trimmedLine = line.trim();
        if (trimmedLine) {
            return `<p>${trimmedLine}</p>`;
        }
        return '';
    }).join('');
}

// Generate resume HTML from formatted content (from backend)
function generateResumeHTMLFromFormatted(formattedContent) {
    const personalInfo = formattedContent.personal_info;
    const skills = formattedContent.skills || [];
    const skillsHtml = skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('');
    
    // Format work experience
    let workExperienceHtml = '';
    if (formattedContent.work_experience.raw_text) {
        workExperienceHtml = formatTextContent(formattedContent.work_experience.raw_text);
    }
    
    // Format education
    let educationHtml = '';
    if (formattedContent.education && formattedContent.education.length > 0) {
        educationHtml = formattedContent.education.map(line => `<p>${line}</p>`).join('');
    }
    
    // Format projects
    let projectsHtml = '';
    if (formattedContent.projects && formattedContent.projects.length > 0) {
        projectsHtml = formattedContent.projects.map(line => `<p>${line}</p>`).join('');
    }
    
    // Format certificates
    let certificatesHtml = '';
    if (formattedContent.certificates && formattedContent.certificates.length > 0) {
        certificatesHtml = formattedContent.certificates.map(line => `<p>${line}</p>`).join('');
    }
    
    return `
        <div class="resume">
            <!-- Header -->
            <div class="text-center mb-4">
                <h2>${personalInfo.name}</h2>
                <div class="contact-info">
                    <p><i class="fas fa-envelope"></i> ${personalInfo.email}</p>
                    <p><i class="fas fa-phone"></i> ${personalInfo.phone}</p>
                    ${personalInfo.linkedin ? `<p><i class="fab fa-linkedin"></i> <a href="${personalInfo.linkedin}" target="_blank">${personalInfo.linkedin}</a></p>` : ''}
                    ${personalInfo.github ? `<p><i class="fab fa-github"></i> <a href="${personalInfo.github}" target="_blank">${personalInfo.github}</a></p>` : ''}
                </div>
            </div>

            <!-- Professional Summary -->
            <div class="mb-4">
                <h3>Professional Summary</h3>
                <p>${formattedContent.profile_summary}</p>
            </div>

            <!-- Skills -->
            <div class="mb-4">
                <h3>Skills & Competencies</h3>
                <div class="skills">
                    ${skillsHtml}
                </div>
            </div>

            <!-- Work Experience -->
            <div class="mb-4">
                <h3>Professional Experience</h3>
                <div class="experience-content">
                    ${workExperienceHtml}
                </div>
            </div>

            <!-- Education -->
            <div class="mb-4">
                <h3>Education</h3>
                <div class="education-content">
                    ${educationHtml}
                </div>
            </div>

            <!-- Projects -->
            <div class="mb-4">
                <h3>Key Projects & Achievements</h3>
                <div class="projects-content">
                    ${projectsHtml}
                </div>
            </div>

            ${certificatesHtml ? `
            <!-- Certifications -->
            <div class="mb-4">
                <h3>Certifications & Awards</h3>
                <div class="certifications-content">
                    ${certificatesHtml}
                </div>
            </div>
            ` : ''}
        </div>
    `;
}

// Show AI suggestions
function showAISuggestions(suggestions) {
    let suggestionsHtml = '<div class="ai-suggestions mt-4"><h4><i class="fas fa-robot mr-2"></i>AI Suggestions for Improvement</h4>';
    
    Object.keys(suggestions).forEach(category => {
        if (suggestions[category].length > 0) {
            suggestionsHtml += `<div class="suggestion-category mb-3">`;
            suggestionsHtml += `<h6 class="text-primary">${category.charAt(0).toUpperCase() + category.slice(1)}</h6>`;
            suggestionsHtml += `<ul class="list-unstyled">`;
            suggestions[category].forEach(suggestion => {
                suggestionsHtml += `<li class="mb-1"><i class="fas fa-lightbulb text-warning mr-2"></i>${suggestion}</li>`;
            });
            suggestionsHtml += `</ul></div>`;
        }
    });
    
    suggestionsHtml += '</div>';
    
    // Add suggestions after the resume preview
    $('#resume-preview-card').after(`
        <div class="row mt-4">
            <div class="col-12">
                <div class="card border-warning">
                    <div class="card-header bg-warning text-dark">
                        <h5 class="mb-0">
                            <i class="fas fa-robot mr-2"></i>
                            AI-Powered Suggestions
                        </h5>
                    </div>
                    <div class="card-body">
                        ${suggestionsHtml}
                    </div>
                </div>
            </div>
        </div>
    `);
}

// Download resume as PDF
function downloadResume() {
    const $btn = $('#download-btn');
    const originalText = $btn.html();
    
    $btn.html('<i class="fas fa-spinner fa-spin mr-1"></i>Generating PDF...').prop('disabled', true);
    
    if (!window.currentResumeId) {
        showNotification('No resume generated yet. Please generate a resume first.', 'error');
        $btn.html(originalText).prop('disabled', false);
        return;
    }
    
    // Download PDF from Flask backend
    fetch(`/api/download-resume/${window.currentResumeId}`, {
        method: 'GET',
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to download resume');
        }
        return response.blob();
    })
    .then(blob => {
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        
        // Generate filename with current date
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const filename = `ResumeCraft_Resume_${dateStr}.pdf`;
        a.download = filename;
        
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        showNotification('Resume downloaded successfully!', 'success');
    })
    .catch(error => {
        console.error('Error downloading PDF:', error);
        showNotification('Error downloading PDF. Please try again.', 'error');
    })
    .finally(() => {
        $btn.html(originalText).prop('disabled', false);
    });
}

// Print resume
function printResume() {
    const resumeContent = document.getElementById('resume').innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Resume - Print</title>
            <style>
                body { 
                    font-family: 'Inter', sans-serif; 
                    margin: 0; 
                    padding: 20px; 
                    background: white;
                }
                .resume { 
                    max-width: 800px; 
                    margin: 0 auto; 
                    background: white;
                }
                @media print {
                    body { padding: 0; }
                }
            </style>
        </head>
        <body>
            <div class="resume">${resumeContent}</div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

// Update progress indicator
function updateProgressIndicator(step) {
    $('.step').removeClass('active');
    $(`.step:nth-child(${step})`).addClass('active');
}

// Initialize auto-save functionality
function initializeAutoSave() {
    let autoSaveTimeout;
    
    $('input, textarea').on('input', function() {
        clearTimeout(autoSaveTimeout);
        autoSaveTimeout = setTimeout(() => {
            saveToLocalStorage();
        }, 2000);
    });
    
    // Load saved data on page load
    loadFromLocalStorage();
}

// Save form data to localStorage
function saveToLocalStorage() {
    const formData = collectFormData();
    localStorage.setItem('resumeCraft_formData', JSON.stringify(formData));
}

// Load form data from localStorage
function loadFromLocalStorage() {
    try {
        const savedData = localStorage.getItem('resumeCraft_formData');
        if (savedData) {
            const formData = JSON.parse(savedData);
            
            Object.keys(formData).forEach(key => {
                const $field = $(`#${key}`);
                if ($field.length && formData[key]) {
                    $field.val(formData[key]);
                }
            });
        }
    } catch (error) {
        console.error('Error loading saved data:', error);
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const alertClass = type === 'success' ? 'alert-success' : 
                     type === 'error' ? 'alert-danger' : 'alert-info';
    
    const notification = $(`
        <div class="alert ${alertClass} alert-dismissible fade show position-fixed" 
             style="top: 20px; right: 20px; z-index: 9999; min-width: 300px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} mr-2"></i>
            ${message}
            <button type="button" class="close" data-dismiss="alert">
                <span>&times;</span>
            </button>
        </div>
    `);
    
    $('body').append(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.alert('close');
    }, 5000);
}

// Smooth scrolling for anchor links
$('a[href^="#"]').on('click', function(e) {
    e.preventDefault();
    const target = $(this.getAttribute('href'));
    if (target.length) {
        $('html, body').animate({
            scrollTop: target.offset().top - 100
        }, 500);
    }
});

// Add loading animation to buttons
function addLoadingAnimation($button, text = 'Loading...') {
    const originalText = $button.html();
    $button.html(`<i class="fas fa-spinner fa-spin mr-2"></i>${text}`).prop('disabled', true);
    return originalText;
}

function removeLoadingAnimation($button, originalText) {
    $button.html(originalText).prop('disabled', false);
}

// Form field enhancements
$(document).ready(function() {
    // Add character counters to textareas
    $('textarea').each(function() {
        const $textarea = $(this);
        const maxLength = $textarea.attr('maxlength') || 1000;
        
        const counter = $(`<small class="form-text text-muted character-counter">0/${maxLength} characters</small>`);
        $textarea.after(counter);
        
        $textarea.on('input', function() {
            const length = $(this).val().length;
            counter.text(`${length}/${maxLength} characters`);
            
            if (length > maxLength * 0.9) {
                counter.addClass('text-warning');
            } else {
                counter.removeClass('text-warning');
            }
        });
    });
    
    // Add tooltips to help text
    $('[data-toggle="tooltip"]').tooltip();
    
    // Form section animations
    $('.form-section').each(function(index) {
        $(this).css('animation-delay', `${index * 0.1}s`);
    });
});