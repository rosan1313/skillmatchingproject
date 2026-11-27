package com.csm.skillmatch.dto;

import jakarta.validation.constraints.NotNull;

public record DeploymentRequest(@NotNull(message = "Deployment flag is required") Boolean deployed) {
}
