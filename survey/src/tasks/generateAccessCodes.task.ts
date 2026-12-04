/*
 * Copyright 2025, Polytechnique Montreal and contributors
 *
 * This file is licensed under the MIT License.
 * License text available at https://opensource.org/licenses/MIT
 */
import fs from 'fs';
import path from 'path';
import taskWrapper from 'chaire-lib-backend/lib/tasks/taskWrapper';
import { fileManager } from 'chaire-lib-backend/lib/utils/filesystem/fileManager';

const exportDirectory = 'exports/accessCodes';

/**
 * Generate a random number between min and max (inclusive)
 */
const getRandomInt = (min: number, max: number): number => {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Generate a single random access code in format NNNN-NNNN
 * If a prefix is provided, it will be used for the first digits
 */
const generateCode = (prefix: string = ''): string => {
    // Determine how many random digits we need for the first part
    const firstPartLength = 4 - prefix.length;
    /**
     * Check if a code has 3 or more identical numbers in a row
     */
    const hasThreeOrMoreIdenticalInRow = (code: string): boolean => {
        return /(.)\1\1/.test(code);
    };

    // Check if part of the code has four following numbers, hard-listed because
    // too lazy to figure a regex and so simple...
    const hasFourFollowingNumbers = (code: string): boolean =>
        [
            '1234',
            '2345',
            '3456',
            '4567',
            '5678',
            '6789',
            '0123',
            '7890',
            '0987',
            '9876',
            '8765',
            '7654',
            '6543',
            '5432',
            '4321',
            '3210'
        ].some((part) => code.includes(part));

    // Ensure the generated code does not have 3 or more identical numbers in a row
    let code: string;
    do {
        code = `${prefix}${Array.from({ length: firstPartLength }, () => getRandomInt(0, 9)).join('')}-${Array.from({ length: 4 }, () => getRandomInt(0, 9)).join('')}`;
    } while (hasThreeOrMoreIdenticalInRow(code) || hasFourFollowingNumbers(code));

    return code;
};

/**
 * Generate the specified number of unique access codes
 */
const generateAccessCodes = (count: number, prefix: string = ''): string[] => {
    if (prefix.length > 2) {
        throw new Error('Prefix must be 1 or 2 digits maximum');
    }

    if (!prefix.match(/^\d*$/)) {
        throw new Error('Prefix must contain only digits');
    }

    const codes = new Set<string>();

    while (codes.size < count) {
        codes.add(generateCode(prefix));
    }

    return Array.from(codes);
};

/**
 * Export access codes to a CSV file
 */
const exportAccessCodes = (codes: string[], fileName: string): string => {
    fileManager.directoryManager.createDirectoryIfNotExists(exportDirectory);
    const exportPath = fileManager.getAbsolutePath(path.join(exportDirectory, fileName));

    const csvContent = 'access_code\n' + codes.join('\n');
    fs.writeFileSync(exportPath, csvContent);
    return exportPath;
};

class GenerateAccessCodes {
    async run(argv: { [key: string]: unknown }): Promise<void> {
        try {
            const count =
                typeof argv.count === 'number' ? argv.count : (parseInt(argv.count as string) as number | undefined);
            const prefix = typeof argv.prefix === 'number' ? String(argv.prefix) : (argv.prefix as string) || undefined;

            if (count === undefined || isNaN(count)) {
                throw new Error('Usage: generateAccessCodes --count <count> [--prefix prefix]');
            }

            if (count === undefined || isNaN(count) || count <= 0) {
                throw new Error('Usage: generateAccessCodes --count <count> [--prefix prefix]');
            }

            // Generate codes
            console.log(`Generating ${count} access codes${prefix ? ` with prefix ${prefix}` : ''}...`);
            const codes = generateAccessCodes(count, prefix);

            // Prepare export
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const fileName = `access_codes_${prefix ? prefix + '_' : ''}${count}_${timestamp}.csv`;

            // Export to CSV
            const exportPath = exportAccessCodes(codes, fileName);

            console.log(`${codes.length} access codes successfully generated`);
            console.log(`Codes exported to: ${fileManager.getAbsolutePath(exportPath)}`);
        } catch (error) {
            console.error('Error generating access codes:', error.message);
            throw error;
        }
    }
}

taskWrapper(new GenerateAccessCodes())
    .then(() => {
        console.log('done executing task');
        // eslint-disable-next-line n/no-process-exit
        process.exit(0);
    })
    .catch((err) => {
        console.error('Error executing task generateAccessCodes', err);
        // eslint-disable-next-line n/no-process-exit
        process.exit(1);
    });
