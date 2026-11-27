package com.csm.skillmatch.dto;

public record LoginResponse(String token, long expiresInSeconds, UserResponse user) {
	
}