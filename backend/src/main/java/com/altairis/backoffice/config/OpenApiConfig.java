package com.altairis.backoffice.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Altairis Travel Backoffice API")
                        .version("1.0.0")
                        .description("Hotel management backoffice REST API for Altairis Travel")
                        .contact(new Contact()
                                .name("Altairis Travel")
                                .email("tech@altairis.travel")));
    }
}
