package com.cloudcompile.service;

import com.cloudcompile.dto.AuthResponse;
import com.cloudcompile.dto.LoginRequest;
import com.cloudcompile.dto.RegisterRequest;
import com.cloudcompile.dto.UserDto;
import com.cloudcompile.entity.UserEntity;
import com.cloudcompile.exception.InvalidCredentialsException;
import com.cloudcompile.exception.RateLimitExceededException;
import com.cloudcompile.exception.ResourceNotFoundException;
import com.cloudcompile.exception.UserAlreadyExistsException;
import com.cloudcompile.repository.UserRepository;
import com.cloudcompile.security.JwtTokenProvider;
import com.cloudcompile.security.LoginRateLimiter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final LoginRateLimiter loginRateLimiter;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       LoginRateLimiter loginRateLimiter) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.loginRateLimiter = loginRateLimiter;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Attempting to register user: {}", request.username());

        if (userRepository.existsByUsername(request.username())) {
            throw new UserAlreadyExistsException("Username '" + request.username() + "' is already registered");
        }

        if (userRepository.existsByEmail(request.email())) {
            throw new UserAlreadyExistsException("Email '" + request.email() + "' is already registered");
        }

        String hashedPassword = passwordEncoder.encode(request.password());
        UserEntity user = new UserEntity(request.username(), request.email(), hashedPassword);
        UserEntity savedUser = userRepository.save(user);

        String token = jwtTokenProvider.createToken(savedUser.getId(), savedUser.getUsername(), savedUser.getRole());
        log.info("User '{}' registered successfully with id: {}", savedUser.getUsername(), savedUser.getId());

        return new AuthResponse(token, savedUser.getId(), savedUser.getUsername(), savedUser.getEmail());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String username = request.username();

        if (loginRateLimiter.isBlocked(username)) {
            log.warn("Login blocked for username '{}' due to repeated failed attempts", username);
            throw new RateLimitExceededException("Too many failed login attempts. Please wait 60 seconds before trying again.");
        }

        UserEntity user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElse(null);

        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            loginRateLimiter.recordFailedAttempt(username);
            log.warn("Invalid authentication attempt for username '{}'", username);
            throw new InvalidCredentialsException("Invalid username or password");
        }

        loginRateLimiter.recordSuccess(username);
        String token = jwtTokenProvider.createToken(user.getId(), user.getUsername(), user.getRole());
        log.info("User '{}' logged in successfully", user.getUsername());

        return new AuthResponse(token, user.getId(), user.getUsername(), user.getEmail());
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return UserDto.from(user);
    }
}
