(function() {
    "use strict";

    var birthDateInput = document.getElementById('birthDate');
    var birthTimeInput = document.getElementById('birthTime');
    var calculateBtn = document.getElementById('calculateAge');
    var ageResult = document.getElementById('ageResult');

    // Set max date to today
    var today = new Date();
    var maxDate = today.toISOString().split('T')[0];
    birthDateInput.setAttribute('max', maxDate);

    // Auto-update every second if result is visible
    var updateInterval = null;

    function calculateAge() {
        var birthDate = birthDateInput.value;
        var birthTime = birthTimeInput.value || '00:00';
        
        if (!birthDate) {
            alert('Please select your birth date');
            return;
        }

        // Combine date and time
        var birthDateTime = new Date(birthDate + 'T' + birthTime + ':00');
        var now = new Date();

        if (birthDateTime > now) {
            alert('Birth date cannot be in the future');
            return;
        }

        // Calculate difference
        var diffMs = now - birthDateTime;
        
        if (diffMs < 0) {
            return;
        }

        // Total time units
        var totalSeconds = Math.floor(diffMs / 1000);
        var totalMinutes = Math.floor(totalSeconds / 60);
        var totalHours = Math.floor(totalMinutes / 60);
        var totalDays = Math.floor(totalHours / 24);

        // Calculate years
        var years = now.getFullYear() - birthDateTime.getFullYear();
        
        // Calculate months
        var months = now.getMonth() - birthDateTime.getMonth();
        if (months < 0) {
            months += 12;
            years--;
        }
        
        // Calculate days - check if birthday has passed this month
        var days = now.getDate() - birthDateTime.getDate();
        if (days < 0) {
            // Get last day of previous month
            var lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
            days = lastDayPrevMonth - birthDateTime.getDate() + now.getDate();
            months--;
            if (months < 0) {
                months = 11;
                years--;
            }
        }
        
        // Calculate hours
        var hours = now.getHours() - birthDateTime.getHours();
        if (hours < 0) {
            hours += 24;
            days--;
            // Re-check days after adjustment
            if (days < 0) {
                var lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
                days = lastDayPrevMonth - birthDateTime.getDate() + now.getDate();
                months--;
                if (months < 0) {
                    months = 11;
                    years--;
                }
            }
        }
        
        // Calculate minutes
        var minutes = now.getMinutes() - birthDateTime.getMinutes();
        if (minutes < 0) {
            minutes += 60;
            hours--;
            if (hours < 0) {
                hours += 24;
                days--;
            }
        }
        
        // Calculate seconds
        var seconds = now.getSeconds() - birthDateTime.getSeconds();
        if (seconds < 0) {
            seconds += 60;
            minutes--;
            if (minutes < 0) {
                minutes += 60;
                hours--;
                if (hours < 0) {
                    hours += 24;
                    days--;
                }
            }
        }
        
        // Ensure all values are non-negative
        if (years < 0) { years = 0; months = 0; days = 0; hours = 0; minutes = 0; seconds = 0; }
        if (months < 0) { months = 0; }
        if (days < 0) { days = 0; }
        if (hours < 0) { hours = 0; }
        if (minutes < 0) { minutes = 0; }
        if (seconds < 0) { seconds = 0; }

        // Update display
        document.getElementById('years').textContent = years;
        document.getElementById('months').textContent = months;
        document.getElementById('days').textContent = days;
        document.getElementById('hours').textContent = hours;
        document.getElementById('minutes').textContent = minutes;
        document.getElementById('seconds').textContent = seconds;

        document.getElementById('totalDays').textContent = totalDays.toLocaleString();
        document.getElementById('totalHours').textContent = totalHours.toLocaleString();
        document.getElementById('totalMinutes').textContent = totalMinutes.toLocaleString();
        document.getElementById('totalSeconds').textContent = totalSeconds.toLocaleString();

        // Calculate next birthday
        var nextBirthday = new Date(now.getFullYear(), birthDateTime.getMonth(), birthDateTime.getDate());
        if (nextBirthday < now) {
            nextBirthday.setFullYear(now.getFullYear() + 1);
        }
        var daysUntilBirthday = Math.ceil((nextBirthday - now) / (1000 * 60 * 60 * 24));
        document.getElementById('nextBirthday').textContent = 
            nextBirthday.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            }) + ' (' + daysUntilBirthday + ' days)';

        // Show result
        ageResult.style.display = 'block';

        // Start auto-update
        if (updateInterval) {
            clearInterval(updateInterval);
        }
        updateInterval = setInterval(calculateAge, 1000);
    }

    calculateBtn.addEventListener('click', calculateAge);

    // Auto-calculate when inputs change
    birthDateInput.addEventListener('change', function() {
        if (birthDateInput.value) {
            calculateAge();
        }
    });

    birthTimeInput.addEventListener('change', function() {
        if (birthDateInput.value) {
            calculateAge();
        }
    });

})();

