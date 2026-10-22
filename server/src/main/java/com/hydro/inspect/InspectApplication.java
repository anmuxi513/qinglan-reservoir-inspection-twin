package com.hydro.inspect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * MVP backend entry point. Data is kept in memory (see DataStore); switch to MySQL
 * by replacing the store layer, see README.
 */
@SpringBootApplication
@EnableScheduling
public class InspectApplication {
    public static void main(String[] args) {
        SpringApplication.run(InspectApplication.class, args);
    }
}
