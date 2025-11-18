package com.uocc.backend.config;

import com.uocc.backend.dto.response.ApiResponse;
import com.uocc.backend.dto.response.ErrorResponse;
import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

@ControllerAdvice
public class ApiResponseAdvice implements ResponseBodyAdvice<Object> {

    @Override
    public boolean supports(MethodParameter returnType, Class converterType) {
        // Apply to our packages only
        Package p = returnType.getContainingClass().getPackage();
        return p != null && p.getName().startsWith("com.uocc.backend");
    }

    @Override
    public Object beforeBodyWrite(Object body, MethodParameter returnType, MediaType selectedContentType,
                                  Class selectedConverterType, ServerHttpRequest request, ServerHttpResponse response) {
        if (body == null) {
            return ApiResponse.ok(resolveMessage(request), null);
        }
        if (body instanceof ApiResponse) {
            return body; // already wrapped
        }
        // Don't wrap standardized error body
        if (body instanceof ErrorResponse) {
            return body;
        }
        // Avoid breaking String responses (none expected in this project)
        if (body instanceof String) {
            return body;
        }
        return ApiResponse.ok(resolveMessage(request), body);
    }

    private String resolveMessage(ServerHttpRequest request) {
        String method = request.getMethod() != null ? request.getMethod().name() : "GET";
        switch (method) {
            case "POST":
                return "Created";
            case "PUT":
            case "PATCH":
                return "Updated";
            case "DELETE":
                return "Deleted";
            case "GET":
            default:
                return "Success";
        }
    }
}
