package com.uocc.backend.dto.response;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IncidentResponse {
    private Long id;
    private String title;
    private String description;
    private String status;
    private String severity;
    private String type;
    private JsonNode location;
    private LocalDateTime reportedAt;
    private LocalDateTime resolvedAt;
    private String assignedTo;
    private JsonNode tags;
}
