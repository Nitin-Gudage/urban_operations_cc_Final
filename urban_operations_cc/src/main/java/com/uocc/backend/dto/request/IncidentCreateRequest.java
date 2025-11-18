package com.uocc.backend.dto.request;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentCreateRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200, message = "Title must be between 5 and 200 characters")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Severity is required")
    @Pattern(regexp = "^(low|medium|high|critical)$", message = "Severity must be low, medium, high, or critical")
    private String severity;

    @NotBlank(message = "Type is required")
    private String type;

    @Pattern(regexp = "^(active|investigating|resolved|closed)$", message = "Status must be active, investigating, resolved, or closed")
    private String status;

    private JsonNode location;
    
    private String assignedTo;
    
    private JsonNode tags;
}
